"""
BMI Calculator — LangGraph workflow with Async support.
"""

import operator
from typing import Optional, List, Annotated
from typing_extensions import TypedDict

from langgraph.graph import StateGraph, START, END
from groq_client import generate_from_groq


# ─── State ────────────────────────────────────────────────────────────────────

class BmiState(TypedDict):
    weight_kg: float
    height_cm: float
    bmi: Optional[float]
    category: Optional[str]
    insight: Optional[str]
    error: Optional[str]
    # Execution trace of nodes
    trace: Annotated[List[str], operator.add]


# ─── WHO BMI categories ───────────────────────────────────────────────────────

def _bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "Underweight"
    if bmi < 25.0:
        return "Normal weight"
    if bmi < 30.0:
        return "Overweight"
    return "Obese"


# ─── Nodes ────────────────────────────────────────────────────────────────────

async def validate_input(state: BmiState) -> BmiState:
    """Check that weight and height are positive numbers."""
    w = state.get("weight_kg")
    h = state.get("height_cm")

    if not isinstance(w, (int, float)) or w <= 0:
        return {"error": "Weight must be a positive number.", "trace": ["validate_input"]}
    if not isinstance(h, (int, float)) or h <= 0:
        return {"error": "Height must be a positive number.", "trace": ["validate_input"]}
    if w > 700:
        return {"error": "Weight value seems unrealistic (> 700 kg).", "trace": ["validate_input"]}
    if h > 300:
        return {"error": "Height value seems unrealistic (> 300 cm).", "trace": ["validate_input"]}

    return {"error": None, "trace": ["validate_input"]}


async def calculate_bmi(state: BmiState) -> BmiState:
    """Compute BMI and map to a WHO category."""
    height_m = state["height_cm"] / 100
    bmi = round(state["weight_kg"] / (height_m ** 2), 1)
    return {"bmi": bmi, "category": _bmi_category(bmi), "trace": ["calculate_bmi"]}


async def generate_insight(state: BmiState) -> BmiState:
    """Ask Groq for a short, personalised health insight (Async)."""
    prompt = (
        f"A person has a BMI of {state['bmi']} which is classified as '{state['category']}'. "
        "In exactly 2 sentences, give them a friendly, evidence-based health tip. "
        "Do not repeat the BMI number or category label in your response."
    )
    try:
        completion = await generate_from_groq(prompt)
        insight = completion.choices[0].message.content.strip()
    except Exception as exc:
        insight = f"Could not generate insight: {exc}"

    return {"insight": insight, "trace": ["generate_insight"]}


# ─── Conditional routing ──────────────────────────────────────────────────────

def _route_after_validation(state: BmiState) -> str:
    return END if state.get("error") else "calculate_bmi"


# ─── Build & compile the graph ────────────────────────────────────────────────

def _build_graph() -> StateGraph:
    graph = StateGraph(BmiState)

    graph.add_node("validate_input", validate_input)
    graph.add_node("calculate_bmi", calculate_bmi)
    graph.add_node("generate_insight", generate_insight)

    graph.add_edge(START, "validate_input")

    graph.add_conditional_edges("validate_input", _route_after_validation)
    graph.add_edge("calculate_bmi", "generate_insight")
    graph.add_edge("generate_insight", END)

    return graph


bmi_workflow = _build_graph().compile()
