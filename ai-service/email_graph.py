"""
Email Workflow — LangGraph orchestrator for iterative email drafting and mock sending (Async).
"""

import json
import operator
from typing import Optional, List, Annotated
from typing_extensions import TypedDict

from langgraph.graph import StateGraph, START, END
from groq_client import generate_from_groq


# ─── State ────────────────────────────────────────────────────────────────────

class EmailState(TypedDict):
    # Standard metadata
    recipient: Optional[str]
    subject: Optional[str]
    body: Optional[str]
    # Input prompt or feedback
    prompt: str
    feedback: Optional[str]
    # Status: "drafting" | "approved" | "sent"
    status: str
    # Execution trace
    trace: Annotated[List[str], operator.add]


# ─── Nodes ────────────────────────────────────────────────────────────────────

async def draft_email(state: EmailState) -> dict:
    """Generate or refine an email draft based on user prompt and feedback (Async)."""
    prev_body = state.get("body", "")
    prev_subject = state.get("subject", "")
    feedback = state.get("feedback")
    
    # System prompt for drafting
    system_prompt = (
        "You are an expert email assistant. "
        "Generate a professional email with a clear Subject and Body.\n"
        "If there is previous content and feedback, refine the draft accordingly.\n"
        "Ensure the output is valid JSON: {\"subject\": \"string\", \"body\": \"string\"}"
    )
    
    user_content = f"Initial Prompt: {state['prompt']}\n"
    if prev_body:
        user_content += f"Current Subject: {prev_subject}\n"
        user_content += f"Current Body: {prev_body}\n"
    if feedback:
        user_content += f"Feedback from User: {feedback}\n"
        
    try:
        completion = await generate_from_groq(f"{system_prompt}\n\nUser: {user_content}")
        raw_resp = completion.choices[0].message.content
        
        # Parse JSON
        if "```json" in raw_resp:
            raw_resp = raw_resp.split("```json")[1].split("```")[0].strip()
        elif "```" in raw_resp:
            raw_resp = raw_resp.split("```")[1].split("```")[0].strip()
            
        data = json.loads(raw_resp)
        return {
            "subject": data.get("subject", "No Subject"),
            "body": data.get("body", "No Content"),
            "status": "awaiting_approval",
            "trace": ["draft_email"]
        }
    except Exception as exc:
        print(f"Drafting error: {exc}")
        return {
            "subject": "Error drafting email",
            "body": f"Could not generate draft: {exc}",
            "status": "error",
            "trace": ["draft_email"]
        }


async def send_email(state: EmailState) -> dict:
    """Mock sending the email."""
    # In a real app, this would use an SMTP client or an API like SendGrid
    print(f"--- SENDING EMAIL ---")
    print(f"To: {state.get('recipient')}")
    print(f"Subject: {state.get('subject')}")
    print(f"Body: {state.get('body')}")
    print(f"----------------------")
    
    return {
        "status": "sent",
        "trace": ["send_email"]
    }


# ─── Routing ──────────────────────────────────────────────────────────────────

def route_next(state: EmailState) -> str:
    if state.get("status") == "approved":
        return "send_email"
    return END


# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_email_graph() -> StateGraph:
    graph = StateGraph(EmailState)
    
    graph.add_node("draft_email", draft_email)
    graph.add_node("send_email", send_email)
    
    graph.add_edge(START, "draft_email")
    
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
