import json
import asyncio
from typing import AsyncGenerator
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

# Internal Imports (Modular Refactor)
from config.settings import PROJECT_NAME, VERSION, DESCRIPTION
from state.agent_state import ChatState, BmiState, EmailState
from services.llm_service import generate_from_groq, GROQ_MODEL
from services.memory_service import sync_memory_service
from graphs.bmi_graph import bmi_workflow
from graphs.email_graph import email_workflow
from graphs.chat_graph import chat_workflow
from langchain_core.messages import HumanMessage, AIMessage

@asynccontextmanager
async def lifespan(app: FastAPI):
    # System Start
    yield
    # Shutdown logic
    sync_memory_service()

app = FastAPI(
    title=PROJECT_NAME, 
    version=VERSION, 
    description=DESCRIPTION,
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Shared Pydantic Models ---
class ChatPayload(BaseModel):
    content: str
    thread_id: str = "default_session"

class BmiPayload(BaseModel):
    weight_kg: float
    height_cm: float

class EmailPayload(BaseModel):
    prompt: str
    recipient: str = "user@example.com"
    subject: str = ""
    body: str = ""
    approved: bool = False
    feedback: str = ""

# --- API Endpoints ---

@app.get("/health")
async def health_check():
    return {"status": "online", "model": GROQ_MODEL, "project": PROJECT_NAME}

@app.post("/bmi")
async def bmi_endpoint(payload: BmiPayload):
    """Standalone BMI calculation workflow."""
    inputs: BmiState = {
        "weight_kg": payload.weight_kg,
        "height_cm": payload.height_cm,
        "bmi": None, "category": None, "insight": None, "error": None, "trace": []
    }
    try:
        final_state = await bmi_workflow.ainvoke(inputs)
        return final_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/email")
async def email_endpoint(payload: EmailPayload):
    """Standalone Email drafting & sending workflow."""
    inputs: EmailState = {
        "prompt": payload.prompt,
        "recipient": payload.recipient,
        "subject": payload.subject,
        "body": payload.body,
        "status": "approved" if payload.approved else "drafting",
        "feedback": payload.feedback,
        "trace": []
    }
    try:
        final_state = await email_workflow.ainvoke(inputs)
        return final_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat_endpoint(payload: ChatPayload):
    """
    Agentic Orchestrator (Orchestrated Streaming).
    Returns an event-stream of tokens and final graph state.
    """
    config = {
        "configurable": {"thread_id": payload.thread_id},
        "recursion_limit": 50
    }
    initial_input: ChatState = {
        "messages": [HumanMessage(content=payload.content)],
        "next": None,
        "tool_params": None,
        "bmi_result": None,
        "weather_result": None,
        "email_result": None,
        "math_result": None,
        "trace": []
    }

    async def event_generator() -> AsyncGenerator[str, None]:
        try:
            async for event in chat_workflow.astream_events(initial_input, config, version="v2"):
                kind = event["event"]
                
                # --- Chat Model Streaming (Tokens) ---
                if kind == "on_chat_model_stream":
                    token = event["data"]["chunk"].content
                    if token:
                        yield f"data: {json.dumps({'token': token})}\n\n"
                
                # --- Graph Lifecycle End ---
                elif kind == "on_chain_end" and event["name"] == "LangGraph":
                    # Use the output from the final event (Fastest & most stable)
                    final_state = event.get("data", {}).get("output", {})
                    if not final_state: continue
                    
                    messages = final_state.get("messages", [])
                    
                    # Get the last assistant message content for tools that don't stream
                    final_content = ""
                    for m in reversed(messages):
                        if not isinstance(m, HumanMessage):
                            final_content = m.content
                            break

                    # Flatten for frontend compatibility
                    final_payload = {
                        "done": True,
                        "content": final_content,
                        "weather_result": final_state.get("weather_result"),
                        "bmi_result": final_state.get("bmi_result"),
                        "email_result": final_state.get("email_result"),
                        "math_result": final_state.get("math_result"),
                        "trace": final_state.get("trace", [])
                    }
                    yield f"data: {json.dumps(final_payload)}\n\n"
        except Exception as e:
            error_payload = {"done": True, "error": str(e), "trace": ["stream_error"]}
            yield f"data: {json.dumps(error_payload)}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
