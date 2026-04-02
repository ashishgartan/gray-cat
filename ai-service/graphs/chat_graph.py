from typing import Annotated, Literal
from langgraph.graph import StateGraph, START, END
from langchain_core.messages import AIMessage, SystemMessage
from langsmith import traceable

# Internal Imports
from state.agent_state import ChatState
from services.llm_service import get_chat_model, GROQ_MODEL
from services.memory_service import checkpointer
from nodes.planner import planner_node
from nodes.router import router_node

# Tool Handlers (Bridges between ChatState and Tool workflows)
from graphs.bmi_graph import bmi_handler
from graphs.weather_graph import weather_handler
from graphs.email_graph import email_handler
from graphs.math_graph import math_handler

# ─── Core Agent Node ───────────────────────────────────────────────────────────

@traceable(name="node:chat_agent")
async def chat_agent(state: ChatState) -> ChatState:
    """Standard conversational agent for general queries with streaming support."""
    model = get_chat_model()
    
    messages = state["messages"]
    # Ensure system prompt is present for personality
    if not any(isinstance(m, SystemMessage) for m in messages):
        messages = [
            SystemMessage(content=(
                "You are Blue Gray Cat, a premium intelligence terminal. "
                "Your persona is professional, minimalist, and high-performance. "
                "Maintain professional monochrome brevity and precision, "
                "but always remain helpful. Avoid being dismissive; each input deserves a sharp response."
            ))
        ] + list(messages)

    try:
        full_content = ""
        async for chunk in model.astream(messages):
            full_content += chunk.content
            
        # Manually append to the current trace since operator.add was removed
        current_trace = state.get("trace", [])
        return {
            "messages": [AIMessage(content=full_content)],
            "trace": current_trace + ["chat_agent_streamed"]
        }
    except Exception as exc:
        return {
            "messages": [AIMessage(content=f"Error in chat instance: {exc}")],
            "trace": ["chat_agent_error"]
        }


# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_chat_graph() -> StateGraph:
    """
    Construct the agentic orchestrator.
    Path: START -> PLANNER -> ROUTER -> [Tool Handlers -> PLANNER | CHAT_AGENT -> END]
    """
    graph = StateGraph(ChatState)
    
    # Nodes
    graph.add_node("planner", planner_node)
    graph.add_node("chat_agent", chat_agent)
    graph.add_node("bmi_handler", bmi_handler)
    graph.add_node("weather_handler", weather_handler)
    graph.add_node("email_handler", email_handler)
    graph.add_node("math_handler", math_handler)
    
    # START -> planner
    graph.add_edge(START, "planner")
    
    # planner -> router -> [tools/chat]
    graph.add_conditional_edges(
        "planner",
        router_node,
        {
            "chat_agent": "chat_agent",
            "bmi_handler": "bmi_handler",
            "weather_handler": "weather_handler",
            "email_handler": "email_handler",
            "math_handler": "math_handler",
            END: END
        }
    )
    
    # ALL tools loop back to planner to check if more execution is needed!
    graph.add_edge("bmi_handler", "planner")
    graph.add_edge("weather_handler", "planner")
    graph.add_edge("email_handler", "planner")
    graph.add_edge("math_handler", "planner")
    
    # final chat agent goes to END
    graph.add_edge("chat_agent", END)
    
    return graph

# ─── Compilation ──────────────────────────────────────────────────────────────
# ─── Compilation ──────────────────────────────────────────────────────────────

# 1. Primary Workflow (with in-memory checkpointer for FastAPI service)
chat_workflow = _build_chat_graph().compile(
    checkpointer=checkpointer,
    name="LangGraph"
)

# 2. Studio Workflow (WITHOUT custom checkpointer as required by LangGraph CLI/Platform)
chat_workflow_studio = _build_chat_graph().compile(
    name="LangGraph (Studio)"
)
