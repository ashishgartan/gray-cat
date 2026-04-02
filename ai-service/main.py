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
from graphs.registry import bmi_workflow, chat_workflow, email_workflow
from langchain_core.messages import HumanMessage, AIMessage


def _is_low_signal_content(content: str) -> bool:
    stripped = content.strip()
    if not stripped:
        return True

    return all(not char.isalnum() for char in stripped)


def _tool_result_fallback(final_state: ChatState) -> str | None:
    math_result = final_state.get("math_result")
    if math_result:
        return f"{math_result['expression']} = {math_result['result']}"

    bmi_result = final_state.get("bmi_result")
    if bmi_result:
        return (
            f"BMI: {bmi_result['bmi']} ({bmi_result['category']}). "
            f"{bmi_result['insight']}"
        )

    weather_result = final_state.get("weather_result")
    if weather_result:
        return (
            f"{weather_result['location']}: {weather_result['condition']}, "
            f"{weather_result['temp']} C."
        )

    web_search_result = final_state.get("web_search_result")
    if web_search_result and web_search_result.get("results"):
        top_result = web_search_result["results"][0]
        return f"{top_result['title']} - {top_result['url']}"

    email_result = final_state.get("email_result")
    if email_result:
        return email_result.get("body") or email_result.get("subject")

    return None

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
    model: str = Field(default=GROQ_MODEL)

class BmiPayload(BaseModel):
    weight_kg: float
    height_cm: float

class EmailPayload(BaseModel):
    prompt: str = ""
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
        return {
            **final_state,
            "bmi_result": {
                "bmi": final_state.get("bmi"),
                "category": final_state.get("category"),
                "insight": final_state.get("insight"),
                "weight_kg": final_state.get("weight_kg"),
                "height_cm": final_state.get("height_cm"),
            },
        }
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
        "configurable": {
            "thread_id": payload.thread_id,
            "model_name": payload.model or GROQ_MODEL,
        },
        "recursion_limit": 5
    }
    initial_input: ChatState = {
        "messages": [HumanMessage(content=payload.content)],
        "next": None,
        "tool_params": None,
        "bmi_result": None,
        "weather_result": None,
        "web_search_result": None,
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
                    
                    # Prefer the final assistant message, but fall back to structured tool output
                    # if the synthesis step produced empty or low-signal content.
                    final_content = "I've processed your request."
                    for m in reversed(messages):
                        if not isinstance(m, HumanMessage) and m.content:
                            final_content = m.content
                            break

                    fallback_content = _tool_result_fallback(final_state)
                    if fallback_content and _is_low_signal_content(final_content):
                        final_content = fallback_content

                    # Flatten for frontend compatibility
                    final_payload = {
                        "done": True,
                        "content": final_content,
                        "weather_result": final_state.get("weather_result"),
                        "web_search_result": final_state.get("web_search_result"),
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
