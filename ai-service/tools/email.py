import json
from langsmith import traceable
from state.agent_state import EmailState
from services.llm_service import generate_from_groq

@traceable(name="tool:draft_email_logic")
async def draft_email_logic(state: EmailState) -> dict:
    """Generate or refine an email draft based on user prompt and feedback."""
    # If already approved, skip drafting and keep current body
    if state.get("status") == "approved":
         return {"trace": ["skipped_drafting"]}

    prev_body = state.get("body", "")
    prev_subject = state.get("subject", "")
    feedback = state.get("feedback")
    
    system_prompt = (
        "You are an expert email assistant. "
        "Generate a professional email with a clear Subject and Body.\n"
        "If there is previous content and feedback, refine the draft accordingly.\n"
        "Ensure the output is valid JSON: {\"subject\": \"string\", \"body\": \"string\"}"
    )
    
    user_content = f"Initial Prompt: {state.get('prompt', '')}\n"
    if prev_body:
        user_content += f"Current Subject: {prev_subject}\n"
        user_content += f"Current Body: {prev_body}\n"
    if feedback:
        user_content += f"Feedback from User: {feedback}\n"
        
    try:
        completion = await generate_from_groq(f"{system_prompt}\n\nUser: {user_content}", json_mode=True)
        raw_resp = completion.choices[0].message.content
            
        data = json.loads(raw_resp)
        return {
            "subject": data.get("subject", "No Subject"),
            "body": data.get("body", "No Content"),
            "status": "awaiting_approval",
            "trace": ["draft_email"]
        }
    except Exception as exc:
        return {
            "subject": "Error drafting email",
            "body": f"Could not generate draft: {exc}",
            "status": "error",
            "trace": ["draft_email_error"]
        }

@traceable(name="tool:send_email_logic")
async def send_email_logic(state: EmailState) -> dict:
    """Simulate sending an email."""
    print(f"--- [SENDING EMAIL] ---")
    print(f"To: {state.get('recipient') or 'no-recipient@test.com'}")
    print(f"Subject: {state.get('subject')}")
    print(f"Body: {state.get('body')}")
    print(f"------------------------")
    return {"status": "sent", "trace": ["send_email_complete"]}
