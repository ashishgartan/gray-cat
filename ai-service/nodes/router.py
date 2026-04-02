from langgraph.graph import END
from state.agent_state import ChatState
from langsmith import traceable

@traceable(name="node:router", run_type="chain")
def router_node(state: ChatState) -> str:
    """
    Decide which tool to call next or finish (Conditional Edge Logic).
    """
    next_node = state.get("next")
    
    # Handle both short keys and direct node names
    mapping = {
        "bmi": "bmi_handler", "bmi_handler": "bmi_handler",
        "weather": "weather_handler", "weather_handler": "weather_handler",
        "web_search": "web_search_handler", "web_search_handler": "web_search_handler",
        "email": "email_handler", "email_handler": "email_handler",
        "math": "math_handler", "math_handler": "math_handler",
        "chat": "chat_agent", "chat_agent": "chat_agent",
        "clarify": "clarify_handler", "clarify_handler": "clarify_handler"
    }
    
    return mapping.get(next_node, END)
