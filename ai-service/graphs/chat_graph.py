from langgraph.graph import END, START, StateGraph

from handlers.bmi_handler import bmi_handler
from handlers.email_handler import email_handler
from handlers.math_handler import math_handler
from handlers.weather_handler import weather_handler
from handlers.web_search_handler import web_search_handler
from handlers.mcp_handler import mcp_handler
from nodes.chat_agent import chat_agent
from nodes.clarify import clarify_handler
from state.agent_state import ChatState
from services.memory_service import checkpointer
from nodes.planner import planner_node
from nodes.router import router_node

def _build_chat_graph() -> StateGraph:
    graph = StateGraph(ChatState)
    graph.add_node("planner", planner_node)
    graph.add_node("chat_agent", chat_agent)
    graph.add_node("bmi_handler", bmi_handler)
    graph.add_node("weather_handler", weather_handler)
    graph.add_node("web_search_handler", web_search_handler)
    graph.add_node("email_handler", email_handler)
    graph.add_node("math_handler", math_handler)
    graph.add_node("mcp_handler", mcp_handler)
    graph.add_node("clarify_handler", clarify_handler)
    graph.add_edge(START, "planner")
    graph.add_conditional_edges(
        "planner",
        router_node,
        {
            "chat_agent": "chat_agent",
            "bmi_handler": "bmi_handler",
            "weather_handler": "weather_handler",
            "web_search_handler": "web_search_handler",
            "email_handler": "email_handler",
            "math_handler": "math_handler",
            "mcp_handler": "mcp_handler",
            "clarify_handler": "clarify_handler",
            END: END
        }
    )
    graph.add_edge("bmi_handler", "planner")
    graph.add_edge("weather_handler", "planner")
    graph.add_edge("web_search_handler", "planner")
    graph.add_edge("email_handler", "planner")
    graph.add_edge("math_handler", "planner")
    graph.add_edge("mcp_handler", "planner")
    graph.add_edge("chat_agent", END)
    graph.add_edge("clarify_handler", END)
    return graph

chat_workflow = _build_chat_graph().compile(
    checkpointer=checkpointer,
    name="LangGraph"
)

chat_workflow_studio = _build_chat_graph().compile(
    name="LangGraph (Studio)"
)
