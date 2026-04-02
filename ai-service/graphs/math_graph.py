from langgraph.graph import StateGraph, START, END
from langsmith import traceable
from state.agent_state import MathState
from tools.math import calculate_math

# ─── Nodes ────────────────────────────────────────────────────────────────────

@traceable(name="node:calculate_math")
async def calculate_math_node(state: MathState) -> dict:
    """Safe arithmetic expression evaluation."""
    return await calculate_math(state)


# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_math_graph() -> StateGraph:
    graph = StateGraph(MathState)
    graph.add_node("calculate_math", calculate_math_node)
    graph.add_edge(START, "calculate_math")
    graph.add_edge("calculate_math", END)
    return graph

math_workflow = _build_math_graph().compile()
