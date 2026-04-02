from langgraph.graph import StateGraph, START, END
from state.agent_state import BmiState
from tools.bmi import validate_bmi_input, calculate_bmi, generate_bmi_insight
from langsmith import traceable

# ─── Nodes ────────────────────────────────────────────────────────────────────

@traceable(name="node:validate_input")
async def validate_input_node(state: BmiState) -> dict:
    return await validate_bmi_input(state)

@traceable(name="node:calculate_bmi")
async def calculate_bmi_node(state: BmiState) -> dict:
    return await calculate_bmi(state)

@traceable(name="node:generate_insight")
async def generate_insight_node(state: BmiState) -> dict:
    return await generate_bmi_insight(state)

# ─── Routing ──────────────────────────────────────────────────────────────────

def should_continue(state: BmiState) -> str:
    if state.get("error"):
        return END
    return "calculate_bmi"

# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_bmi_graph() -> StateGraph:
    graph = StateGraph(BmiState)
    
    graph.add_node("validate_input", validate_input_node)
    graph.add_node("calculate_bmi", calculate_bmi_node)
    graph.add_node("generate_insight", generate_insight_node)
    
    graph.add_edge(START, "validate_input")
    
    graph.add_conditional_edges(
        "validate_input",
        should_continue,
        {
            "calculate_bmi": "calculate_bmi",
            END: END
        }
    )
    
    graph.add_edge("calculate_bmi", "generate_insight")
    graph.add_edge("generate_insight", END)
    
    return graph

bmi_workflow = _build_bmi_graph().compile()
