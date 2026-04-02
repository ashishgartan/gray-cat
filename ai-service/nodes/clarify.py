from langchain_core.messages import AIMessage
from langsmith import traceable

from state.agent_state import ChatState


@traceable(name="node:clarify_handler")
async def clarify_handler(state: ChatState) -> dict:
    """Return a clarification question directly to the user (Fast and non-LLM)."""
    params = state.get("tool_params", {}).get("clarify", {})
    message = params.get("message", "Could you please provide more details?")

    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=message)],
        "trace": current_trace + ["clarify_handler"],
    }
