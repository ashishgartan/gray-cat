from langchain_core.messages import AIMessage, SystemMessage
from langsmith import traceable

from services.llm_service import get_chat_model
from state.agent_state import ChatState

BASE_SYSTEM_PROMPT = (
    "You are Blue Gray Cat, a premium intelligence terminal. "
    "Your persona is professional, minimalist, and high-performance. "
    "Maintain professional monochrome brevity and precision, "
    "but always remain helpful. Avoid being dismissive; each input deserves a sharp response."
)


def _build_system_prompt(state: ChatState) -> str:
    """Build system prompt with any tool results injected as context."""
    prompt = BASE_SYSTEM_PROMPT

    # Inject web search results so the LLM actually uses them
    web_search_result = state.get("web_search_result")
    if web_search_result and web_search_result.get("results"):
        results = web_search_result["results"]
        results_text = "\n".join(
            f"{i+1}. {r['title']}\n"
            f"Source: {r.get('source') or 'Unknown'}\n"
            f"Published: {r.get('published_at') or 'Unknown'}\n"
            f"URL: {r['url']}\n"
            f"Snippet: {r.get('snippet') or 'No snippet available.'}"
            for i, r in enumerate(results)
        )
        prompt += (
            f"\n\nThe following web search results were retrieved for the query "
            f"'{web_search_result['query']}':\n{results_text}\n\n"
            "Synthesize these results into a sharp, professional summary for the user. "
            "Prioritize concrete facts from the snippets, especially for latest/current questions. "
            "When publish dates are present, explicitly mention them. Include URLs as citations. "
            "Avoid just re-listing links; provide the actual takeaway."
        )

    # Inject weather result context
    weather_result = state.get("weather_result")
    if weather_result:
        prompt += (
            f"\n\nWeather data retrieved: {weather_result.get('location')} — "
            f"{weather_result.get('condition')}, {weather_result.get('temp')}°C, "
            f"humidity {weather_result.get('humidity')}%, wind {weather_result.get('wind')} km/h. "
            "Summarize this naturally for the user."
        )

    # Inject BMI result context
    bmi_result = state.get("bmi_result")
    if bmi_result:
        prompt += (
            f"\n\nBMI calculated: {bmi_result.get('bmi')} ({bmi_result.get('category')}). "
            f"Insight: {bmi_result.get('insight')} "
            "Present this clearly and helpfully."
        )

    # Inject math result context
    math_result = state.get("math_result")
    if math_result:
        prompt += (
            f"\n\nMath result: {math_result.get('expression')} = {math_result.get('result')}. "
            "Present this to the user."
        )

    # Inject MCP result context
    mcp_result = state.get("mcp_result")
    if mcp_result:
        prompt += (
            f"\n\nMCP Tool '{mcp_result.get('tool_name')}' result: {mcp_result.get('result')}. "
            "Synthesize this tool output for the user professionally."
        )

    return prompt


from langchain_core.runnables import RunnableConfig

@traceable(name="node:chat_agent")
async def chat_agent(state: ChatState, config: RunnableConfig) -> ChatState:
    """Standard conversational agent for general queries with streaming support."""
    model_name = config.get("configurable", {}).get("model_name", "llama-3.3-70b-versatile")
    model = get_chat_model(model_name=model_name)

    messages = list(state["messages"])

    # Remove any existing SystemMessage and rebuild with fresh context
    messages = [m for m in messages if not isinstance(m, SystemMessage)]
    messages = [SystemMessage(content=_build_system_prompt(state))] + messages

    try:
        full_content = ""
        async for chunk in model.astream(messages):
            full_content += chunk.content

        current_trace = state.get("trace", [])
        return {
            "messages": [AIMessage(content=full_content)],
            "trace": current_trace + ["chat_agent_streamed"],
        }
    except Exception as exc:
        return {
            "messages": [AIMessage(content=f"Error in chat instance: {exc}")],
            "trace": ["chat_agent_error"],
        }
