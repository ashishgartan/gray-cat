from langchain_core.messages import AIMessage
from langsmith import traceable

from state.agent_state import EmailState
from tools.email import draft_email_logic, send_email_logic


@traceable(name="handler:email")
async def email_handler(state: dict) -> dict:
    """Execute the Email tool logic (Bridge from ChatState)."""
    params = state.get("tool_params", {}).get("email")
    if not params or not params.get("prompt"):
        return {
            "messages": [
                AIMessage(
                    content="I'm happy to help with your outreach. Could you provide a clear prompt or recipient context for the email?"
                )
            ],
            "email_result": None,
            "trace": ["email_handler_fail"],
        }

    email_state: EmailState = {
        "prompt": params.get("prompt"),
        "recipient": params.get("recipient"),
        "subject": params.get("subject"),
        "body": params.get("body"),
        "feedback": params.get("feedback"),
        "status": params.get("status") or "drafting",
        "trace": [],
    }
    email_state.update(await draft_email_logic(email_state))

    if email_state["status"] == "approved":
        email_state.update(await send_email_logic(email_state))

    final_content = f"Drafting complete.\n\nSubject: {email_state['subject']}\n\n{email_state['body']}"
    if email_state["status"] == "sent":
        final_content = "Success. I've dispatched that email for you."
    elif email_state["status"] == "awaiting_approval":
        final_content = (
            f"I've prepared a draft for you.\n\nSubject: {email_state['subject']}\n\n{email_state['body']}"
        )

    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=final_content)],
        "email_result": {
            "subject": email_state["subject"],
            "body": email_state["body"],
            "status": email_state["status"],
            "recipient": email_state["recipient"],
        },
        "trace": current_trace + ["email_handler_complete"],
    }
