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

# ─── Handler for Chat Orchestrator ───

@traceable(name="handler:email")
async def email_handler(state: dict) -> dict:
    """Execute the Email tool logic (Bridge from ChatState)."""
    from langchain_core.messages import AIMessage
    
    params = state.get("tool_params", {}).get("email")
    if not params or not params.get("prompt"):
        return {
            "messages": [AIMessage(content="I'm happy to help with your outreach. Could you provide a clear prompt or recipient context for the email?")],
            "email_result": None, "trace": ["email_handler_fail"]
        }
        
    e_state: EmailState = {
        "prompt": params.get("prompt"), "recipient": params.get("recipient"),
        "subject": params.get("subject"), "body": params.get("body"),
        "feedback": params.get("feedback"), "status": params.get("status") or "drafting",
        "trace": []
    }
    
    # Run the drafting node
    res_draft = await draft_email_logic(e_state)
    e_state.update(res_draft)
    
    # If already approved, check if we should send
    if e_state["status"] == "approved":
        res_send = await send_email_logic(e_state)
        e_state.update(res_send)
        
    final_content = f"Drafting complete.\n\nSubject: {e_state['subject']}\n\n{e_state['body']}"
    if e_state["status"] == "sent":
        final_content = f"Success. I've dispatched that email for you."
    elif e_state["status"] == "awaiting_approval":
        final_content = f"I've prepared a draft for you.\n\nSubject: {e_state['subject']}\n\n{e_state['body']}"
        
    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=final_content)],
        "email_result": {
            "subject": e_state["subject"], "body": e_state["body"],
            "status": e_state["status"], "recipient": e_state["recipient"]
        },
        "trace": current_trace + ["email_handler_complete"]
    }

email_workflow = _build_email_graph().compile()
