import json
from langchain_core.messages import SystemMessage, HumanMessage
from langsmith import traceable

# Internal Imports
from state.agent_state import ChatState
from services.llm_service import get_chat_model, generate_from_groq


def _is_cancel_request(content: str) -> bool:
    normalized = " ".join(content.lower().strip().split())
    cancel_phrases = {
        "cancel",
        "cancel it",
        "stop",
        "stop it",
        "never mind",
        "nevermind",
        "leave it",
        "ok leave it",
        "okay leave it",
        "leave this",
        "drop it",
        "forget it",
        "skip it",
    }
    return normalized in cancel_phrases


def _is_fresh_chat_request(content: str) -> bool:
    normalized = " ".join(content.lower().strip().split())
    fresh_chat_phrases = {
        "hi",
        "hello",
        "hey",
        "yo",
        "sup",
        "good morning",
        "good afternoon",
        "good evening",
        "how are you",
        "what's up",
        "whats up",
    }
    return normalized in fresh_chat_phrases


def _is_web_search_request(content: str) -> bool:
    normalized = " ".join(content.lower().strip().split())
    explicit_search_markers = (
        "search",
        "look up",
        "lookup",
        "browse",
        "web",
        "news",
        "breaking",
    )
    if any(marker in normalized for marker in explicit_search_markers):
        return True

    # Avoid hijacking obvious weather prompts such as "current weather in X".
    weather_markers = (
        "weather",
        "forecast",
        "temperature",
        "temp",
        "rain",
        "humidity",
        "wind",
    )
    if any(marker in normalized for marker in weather_markers):
        return False

    freshness_markers = ("latest", "current", "today")
    news_context_markers = (
        "news",
        "headline",
        "headlines",
        "update",
        "updates",
        "happening",
        "happened",
        "event",
        "events",
        "story",
        "stories",
    )
    if any(marker in normalized for marker in freshness_markers) and any(
        marker in normalized for marker in news_context_markers
    ):
        return True

    current_events_terms = (
        "war",
        "conflict",
        "attack",
        "ceasefire",
        "sanctions",
        "missile",
        "strike",
        "election",
        "protest",
        "summit",
    )
    geo_terms = (
        "usa",
        "us",
        "iran",
        "israel",
        "russia",
        "ukraine",
        "china",
        "india",
        "pakistan",
    )
    if any(term in normalized for term in current_events_terms) and any(term in normalized for term in geo_terms):
        return True

    return False

@traceable(name="node:planner")
async def planner_node(state: ChatState) -> dict:
    """
    User Intent Decomposition: Decide which tool to call or use chat.
    Analyze conversation and suggest tool execution.
    """
    messages = state["messages"]
    latest_content = messages[-1].content if messages else ""
    
    # Detect if we are starting a fresh user request or continuing a loop
    is_new_request = isinstance(messages[-1], HumanMessage) if messages else True
    
    # System prompt for planning - STRENGTHENED to prevent tool omission
    # Now that we use JSON mode, we ONLY care about the schema.
    # Check if we already have tool results to synthesize
    has_results = any([
        state.get("weather_result"),
        state.get("web_search_result"),
        state.get("bmi_result"),
        state.get("email_result"),
        state.get("math_result"),
        state.get("mcp_result")
    ])

    system_prompt = """
        You are the 'Lead Discrete Router' for Blue Gray Cat.
        Output ONLY raw JSON in the specified format. 
        NO conversational preamble. NO markdown blocks like ```json.
        
        GOAL: Decide if we need a tool or a chat response.
        
        AVAILABLE NODES: weather, web_search, bmi, email, math, mcp, chat, clarify.
        
        DATA SCHEMAS:
        - weather: {{"location": "string"}}
        - web_search: {{"query": "string"}}
        - bmi: {{"weight_kg": float, "height_cm": float}}
        - email: {{"prompt": "string", "recipient": "string", "subject": "string", "body": "string"}}
        - math: {{"expression": "string"}}
        - mcp: {{"name": "tool_name_here", "args": {{"key": "value"}}}}
        - clarify: {{"message": "string"}}  # Use when required params are missing
        
        RULES:
        1. If user asks for weather but provides NO city/location → use 'clarify' with a message asking for the city.
        2. If user asks to search the web, browse, look something up, or find current information → use 'web_search'.
        3. If user asks for BMI but provides NO weight or height → use 'clarify' with a message asking for both.
        4. If the user explicitly asks to run an MCP tool (e.g. 'hello tool') → use 'mcp' node with the tool name and args.
        5. If all required params are present → use the specific tool node.
        6. If the conversation already contains fresh tool results waiting to be summarized, use 'chat'.
        7. No Hallucination: Never guess or hallucinate parameters.
        
        Response Format:
        {{"next": "node_name", "params": {{"key": "value"}}}}
    """
    
    # Build a simple representation of history for the raw call
    history_str = ""
    for m in messages[-8:]:
        role = "User" if isinstance(m, HumanMessage) else "Assistant"
        # Truncate content to avoid token overflow in planning
        content = m.content[:500] + "..." if len(m.content) > 500 else m.content
        history_str += f"{role}: {content}\n"
    
    # Recursion Check: If trace is already very long, force a chat response to avoid crash
    current_trace = state.get("trace", [])
    if len(current_trace) > 20:
        return {
            "next": "chat_agent",
            "tool_params": None,
            "trace": ["planner_force_stop"]
        }

    if not is_new_request and has_results:
        return {
            "next": "chat_agent",
            "tool_params": {"chat": {}},
            "trace": ["planner_summarize_results"],
        }

    if is_new_request and _is_cancel_request(latest_content):
        return {
            "next": "clarify_handler",
            "tool_params": {
                "clarify": {
                    "message": "Understood. I won't continue that task. Tell me if you want to start something else."
                }
            },
            "trace": ["planner_cancelled"],
            "weather_result": None,
            "web_search_result": None,
            "bmi_result": None,
            "email_result": None,
            "math_result": None,
            "mcp_result": None,
        }

    if is_new_request and _is_fresh_chat_request(latest_content):
        return {
            "next": "chat_agent",
            "tool_params": {"chat": {}},
            "trace": ["planner_fresh_chat"],
            "weather_result": None,
            "web_search_result": None,
            "bmi_result": None,
            "email_result": None,
            "math_result": None,
            "mcp_result": None,
        }

    if is_new_request and _is_web_search_request(latest_content):
        # Heuristic search cleanup
        query = latest_content.strip()
        for prefix in ["search for", "search", "look up", "lookup", "browse"]:
            if query.lower().startswith(prefix):
                 query = query[len(prefix):].strip()
        
        return {
            "next": "web_search_handler",
            "tool_params": {"web_search": {"query": query or latest_content.strip()}},
            "trace": ["planner_web_search"],
            "weather_result": None,
            "web_search_result": None,
            "bmi_result": None,
            "email_result": None,
            "math_result": None,
            "mcp_result": None,
        }
    
    try:
        # Use a raw completion call with JSON Mode to avoid hallucinated apologies
        completion = await generate_from_groq(
            f"{system_prompt}\n\nConversation History:\n{history_str}\n\nPlan the next step:",
            json_mode=True
        )
        raw_resp = completion.choices[0].message.content
        
        data = json.loads(raw_resp)
        next_step = data.get("next", "chat")
        
        # --- Multi-Tool Safety Constraint ---
        # If the planner tries to call a tool that already has a result, force chat synthesis.
        result_key = f"{next_step}_result"
        if next_step != "chat" and state.get(result_key):
             next_step = "chat"
             
        # Map simple keys to actual node names
        node_map = {"chat": "chat_agent", "weather": "weather_handler", "web_search": "web_search_handler", "math": "math_handler", "bmi": "bmi_handler", "email": "email_handler", "mcp": "mcp_handler", "clarify": "clarify_handler"}
        actual_node = node_map.get(next_step, "chat_agent")
        
        # Prepare updates
        # For a new request, we reset the cached results
        if is_new_request:
            updates = {
                "next": actual_node,
                "tool_params": {next_step: data.get("params", {})},
                "trace": ["planner_executed"],
                "weather_result": None, "web_search_result": None, "bmi_result": None,
                "email_result": None, "math_result": None, "mcp_result": None
            }
        else:
            # We are in a loop (e.g. after weather, going to math) - we KEEP results
            updates = {
                "next": actual_node,
                "tool_params": {next_step: data.get("params", {})},
                "trace": ["planner_executed"]
            }
            
        return updates
    except Exception as exc:
        print(f"Planning error: {exc}")
        return {
            "next": "chat_agent",
            "tool_params": None,
            "trace": ["planner_error"],
            "weather_result": None,
            "web_search_result": None,
            "bmi_result": None,
            "email_result": None,
            "math_result": None,
            "mcp_result": None
        }
