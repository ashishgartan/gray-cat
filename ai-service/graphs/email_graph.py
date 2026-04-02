from langgraph.graph import StateGraph, START, END
from langsmith import traceable
from state.agent_state import EmailState
from tools.email import draft_email_logic, send_email_logic

# ─── Nodes ────────────────────────────────────────────────────────────────────

@traceable(name="node:draft_email")
async def draft_email_node(state: EmailState) -> dict:
    """Generate or refine an email draft based on user prompt and feedback."""
    return await draft_email_logic(state)

@traceable(name="node:send_email")
async def send_email_node(state: EmailState) -> dict:
    """Mock sending the email."""
    return await send_email_logic(state)

# ─── Routing ──────────────────────────────────────────────────────────────────

@traceable(name="route:should_send", run_type="chain")
def route_next(state: EmailState) -> str:
    if state.get("status") == "approved":
        return "send_email"
    return END

def route_from_start(state: EmailState) -> str:
    if state.get("status") == "approved":
        return "send_email"
    return "draft_email"


# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_email_graph() -> StateGraph:
    graph = StateGraph(EmailState)
    
    graph.add_node("draft_email", draft_email_node)
    graph.add_node("send_email", send_email_node)
    
    # Use conditional start
    graph.add_conditional_edges(START, route_from_start)
    
    graph.add_conditional_edges(
        "draft_email",
        route_next,
        {
            "send_email": "send_email",
            END: END
        }
    )
    
    graph.add_edge("send_email", END)
    
    return graph

email_workflow = _build_email_graph().compile()
