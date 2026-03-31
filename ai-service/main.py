from fastapi import FastAPI, HTTPException
from typing import Optional, List, Annotated
from pydantic import BaseModel

from groq_client import generate_from_groq, groq_model
from bmi_graph import bmi_workflow
from email_graph import email_workflow
from chat_graph import chat_workflow
from langchain_core.messages import HumanMessage

from fastapi.responses import StreamingResponse
import json
import asyncio

app = FastAPI()





# ─── BMI ──────────────────────────────────────────────────────────────────────

class BmiPayload(BaseModel):
    weight_kg: float
    height_cm: float


@app.post("/bmi")
async def bmi_endpoint(payload: BmiPayload):
    """Run the LangGraph BMI workflow and return the result."""
    initial_state = {
        "weight_kg": payload.weight_kg,
        "height_cm": payload.height_cm,
        "bmi": None,
        "category": None,
        "insight": None,
        "error": None,
        "trace": []
    }

    try:
        result = await bmi_workflow.ainvoke(initial_state)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"BMI workflow failed: {exc}")

    if result.get("error"):
        raise HTTPException(status_code=400, detail=result["error"])

    return {
        "bmi": result["bmi"],
        "category": result["category"],
        "insight": result["insight"],
        "weight_kg": result["weight_kg"],
        "height_cm": result["height_cm"],
        "trace": result.get("trace", [])
    }
# ─── Master Agent ─────────────────────────────────────────────────────────────

class AgentPayload(BaseModel):
    content: str
    thread_id: Optional[str] = None


# ─── (Removed /agent endpoint as it is consolidated into /chat) ────────────────


# ─── Chat Assistant ───────────────────────────────────────────────────────────

@app.post("/chat")
async def chat_endpoint(payload: AgentPayload):
    """Run the general Chat workflow with real-time token streaming."""
    
    # Setup thread ID for persistence
    thread_id = payload.thread_id or "session_0"
    config = {"configurable": {"thread_id": thread_id}}
    
    # We use HumanMessage for the initial input
    initial_state = {
        "messages": [HumanMessage(content=payload.content)],
        "trace": []
    }

    async def event_generator():
        try:
            tokens_sent = False
            async for event in chat_workflow.astream_events(
                initial_state, 
                config, 
                version="v2"
            ):
                kind = event["event"]
                
                # Capture incremental tokens
                if kind == "on_chat_model_stream":
                    content = event["data"]["chunk"].content
                    if content:
                        tokens_sent = True
                        yield f"data: {json.dumps({'token': content})}\n\n"
                
                # Final state processing
                elif kind == "on_chain_end" and event["name"] == "LangGraph":
                    final_output = event["data"]["output"]
                    last_msg = final_output["messages"][-1].content
                    
                    metadata = {
                        "done": True,
                        "token": "" if tokens_sent else last_msg, # Fallback if streaming didn't work
                        "bmi_result": final_output.get("bmi_result"), # NEW: Include BMI data in metadata
                        "trace": final_output.get("trace", []),
                        "thread_id": thread_id
                    }
                    yield f"data: {json.dumps(metadata)}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# ─── Email Assistant ──────────────────────────────────────────────────────────

class EmailPayload(BaseModel):
    prompt: Optional[str] = None
    recipient: Optional[str] = None
    subject: Optional[str] = None
    body: Optional[str] = None
    feedback: Optional[str] = None
    approved: bool = False


@app.post("/email")
async def email_endpoint(payload: EmailPayload):
    """Run the iterative Email workflow (Async)."""
    initial_state = {
        "prompt": payload.prompt or "",
        "recipient": payload.recipient,
        "subject": payload.subject,
        "body": payload.body,
        "feedback": payload.feedback,
        "status": "approved" if payload.approved else "drafting",
        "trace": []
    }

    try:
        # Invoke the email graph
        result = await email_workflow.ainvoke(initial_state)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Email workflow failed: {exc}")

    return {
        "subject": result.get("subject"),
        "body": result.get("body"),
        "status": result.get("status"),
        "trace": result.get("trace", [])
    }
