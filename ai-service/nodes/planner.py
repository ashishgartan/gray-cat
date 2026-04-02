import json
from langchain_core.messages import SystemMessage, HumanMessage
from langsmith import traceable

# Internal Imports
from state.agent_state import ChatState
from services.llm_service import get_chat_model, generate_from_groq

@traceable(name="node:planner")
async def planner_node(state: ChatState) -> dict:
    """
    User Intent Decomposition: Decide which tool to call or use chat.
    Analyze conversation and suggest tool execution.
    """
    messages = state["messages"]
    
    # Detect if we are starting a fresh user request or continuing a loop
    is_new_request = isinstance(messages[-1], HumanMessage) if messages else True
    
    # System prompt for planning - STRENGTHENED to prevent tool omission
    # Now that we use JSON mode, we ONLY care about the schema.
    # Check if we already have tool results to synthesize
    has_results = any([
        state.get("weather_result"),
        state.get("bmi_result"),
        state.get("email_result"),
        state.get("math_result")
    ])

    system_prompt = f"""
        You are the 'Lead Discrete Router' for Blue Gray Cat.
        Output ONLY raw JSON in the specified format. 
        NO conversational preamble. NO markdown blocks like ```json.
        
        GOAL: Decide if we need a tool or a chat response.
        
        AVAILABLE NODES: weather, bmi, email, math, chat.
        
        DATA SCHEMAS:
        - weather: {{"location": "string"}}
        - bmi: {{"weight_kg": float, "height_cm": float}}
        - email: {{"prompt": "string", "recipient": "string", "subject": "string", "body": "string"}}
        - math: {{"expression": "string"}}
        
        STRATEGY:
        1. Results Found: If has_results={has_results}, prioritize the 'chat' node to synthesize the final answer.
        2. Tool Nodes: If specific info is missing (weather, math, health), use the relevant tool.
        3. No Hallucination: Never call the same tool node twice in one session.
        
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
    if len(current_trace) > 10:
        return {
            "next": "chat_agent",
            "tool_params": None,
            "trace": current_trace + ["planner_force_stop"]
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
        node_map = {"chat": "chat_agent", "weather": "weather_handler", "math": "math_handler", "bmi": "bmi_handler", "email": "email_handler"}
        actual_node = node_map.get(next_step, "chat_agent")
        
        # Prepare updates
        # For a new request, we reset the trace and cached results
        if is_new_request:
            updates = {
                "next": actual_node,
                "tool_params": {next_step: data.get("params", {})},
                "trace": ["planner_executed"],
                "weather_result": None, "bmi_result": None,
                "email_result": None, "math_result": None
            }
        else:
            # We are in a loop (e.g. after weather, going to math) - we KEEP results and APPEND trace
            updates = {
                "next": actual_node,
                "tool_params": {next_step: data.get("params", {})},
                "trace": current_trace + ["planner_executed"]
            }
            
        return updates
    except Exception as exc:
        print(f"Planning error: {exc}")
        return {
            "next": "chat",
            "tool_params": None,
            "trace": ["planner_executed"],
            "weather_result": None,
            "bmi_result": None,
            "email_result": None,
            "math_result": None
        }
