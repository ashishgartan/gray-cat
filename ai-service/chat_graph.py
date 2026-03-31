"""
Chat Graph — Unified LangGraph for General Chat and BMI calculation.
Supports persistence, async streaming, and smart intent routing.
"""

import operator
import json
import os
from typing import List, Annotated, Optional
from typing_extensions import TypedDict

from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import MemorySaver
from langchain_core.messages import BaseMessage, AIMessage, HumanMessage, SystemMessage
from langchain_groq import ChatGroq

# Import model info and BMI logic
from groq_client import groq_model, generate_from_groq
from bmi_graph import calculate_bmi, generate_insight, BmiState


# ─── State ────────────────────────────────────────────────────────────────────

class ChatState(TypedDict):
    # Standard LangGraph message history
    messages: Annotated[List[BaseMessage], add_messages]
    # Optional BMI fields if the intent is BMI
    bmi_result: Optional[dict]
    # Internal routing flag: "chat" | "bmi"
    next_action: Optional[str]
    # Execution trace of nodes
    trace: Annotated[List[str], operator.add]


# ─── Nodes ────────────────────────────────────────────────────────────────────

async def intent_router(state: ChatState) -> ChatState:
    """Detect if the user is asking for a BMI calculation or just chatting (Async)."""
    last_msg = state["messages"][-1].content
    
    prompt = (
        "You are an intent classifier for a health assistant. "
        "Determine if the user's message is a request to calculate BMI. "
        "If they provide weight (kg/lb) and height (cm/ft/in), or just ask about BMI, it's a 'bmi' intent. "
        "Otherwise, it's 'chat'.\n\n"
        "Respond with a JSON object: {\"intent\": \"chat\" | \"bmi\", \"weight_kg\": float | null, \"height_cm\": float | null}\n"
        "If units are imperial (lb, ft, in), convert them to kg and cm.\n\n"
        f"User message: \"{last_msg}\""
    )
    
    try:
        # Use Groq specifically for intent routing & extraction
        completion = await generate_from_groq(prompt)
        # Attempt to parse the JSON output from the LLM
        raw_resp = completion.choices[0].message.content
        # Strip potential markdown code blocks
        if "```json" in raw_resp:
            raw_resp = raw_resp.split("```json")[1].split("```")[0].strip()
        elif "```" in raw_resp:
            raw_resp = raw_resp.split("```")[1].split("```")[0].strip()
            
        data = json.loads(raw_resp)
        intent = data.get("intent", "chat")
        
        bmi_result = None
        if intent == "bmi":
            bmi_result = {
                "weight_kg": data.get("weight_kg"),
                "height_cm": data.get("height_cm")
            }
        
        return {
            "next_action": intent,
            "bmi_result": bmi_result,
            "trace": ["intent_router"]
        }
    except Exception as exc:
        # Default to chat on error
        return {
            "next_action": "chat",
            "bmi_result": None,
            "trace": ["intent_router_error"]
        }


async def bmi_handler(state: ChatState) -> ChatState:
    """Run the BMI subgraph logic if we have the data (Async)."""
    bmi_data = state.get("bmi_result")
    
    # If we don't have enough data yet, ask for it
    if not bmi_data or not bmi_data.get("weight_kg") or not bmi_data.get("height_cm"):
        return {
            "messages": [AIMessage(content="I'd be happy to calculate your BMI! Could you please provide your weight (in kg/lb) and height (in cm/ft)?")],
            "bmi_result": None,
            "trace": ["bmi_handler_input_needed"]
        }
        
    # Reuse logic from bmi_graph.py
    calc_state: BmiState = {
        "weight_kg": bmi_data["weight_kg"],
        "height_cm": bmi_data["height_cm"],
        "bmi": None,
        "category": None,
        "insight": None,
        "error": None,
        "trace": []
    }
    
    # Calculate -> Insight
    res = await calculate_bmi(calc_state)
    res = await generate_insight({**calc_state, **res})
    
    # Return the AI response and the structured BMI data for the frontend
    return {
        "messages": [AIMessage(content=f"Your BMI is {res['bmi']} ({res['category']}). Here's a tip: {res['insight']}")],
        "bmi_result": {
            "bmi": res["bmi"],
            "category": res["category"],
            "insight": res["insight"],
            "weight_kg": res["weight_kg"],
            "height_cm": res["height_cm"]
        },
        "trace": ["bmi_handler_complete"]
    }


async def chat_agent(state: ChatState) -> ChatState:
    """Standard LLM chat response using ChatGroq (Async)."""
    model = ChatGroq(model_name=groq_model, temperature=0.7)
    
    messages = state["messages"]
    if not any(isinstance(m, SystemMessage) for m in messages):
        messages = [
            SystemMessage(content="You are Blue Gray Cat, a professional yet witty assistant. Keep responses focused.")
        ] + messages

    try:
        response = await model.ainvoke(messages)
        return {
            "messages": [response],
            "trace": ["chat_agent"]
        }
    except Exception as exc:
        return {
            "messages": [AIMessage(content=f"Error in chat service: {exc}")],
            "trace": ["chat_agent_error"]
        }


# ─── Conditional Routing ──────────────────────────────────────────────────────

def route_next(state: ChatState) -> str:
    return state.get("next_action", "chat")


# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_chat_graph() -> StateGraph:
    graph = StateGraph(ChatState)
    
    graph.add_node("intent_router", intent_router)
    graph.add_node("chat_agent", chat_agent)
    graph.add_node("bmi_handler", bmi_handler)
    
    graph.add_edge(START, "intent_router")
    
    graph.add_conditional_edges(
        "intent_router",
        route_next,
        {
            "chat": "chat_agent",
            "bmi": "bmi_handler"
        }
    )
    
    graph.add_edge("chat_agent", END)
    graph.add_edge("bmi_handler", END)
    
    return graph


# Define memory saver for state persistence
memory = MemorySaver()

# Compile the workflow with the checkpointer
chat_workflow = _build_chat_graph().compile(checkpointer=memory)
