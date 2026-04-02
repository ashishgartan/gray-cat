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

# ─── Handler for Chat Orchestrator ───

@traceable(name="handler:math")
async def math_handler(state: dict) -> dict:
    """Execute the Math tool logic (Bridge from ChatState)."""
    from langchain_core.messages import AIMessage
    
    params = state.get("tool_params", {}).get("math")
    if not params or not params.get("expression"):
        return {
            "messages": [AIMessage(content="I'm ready for the calculation. Could you please provide the arithmetic expression?")],
            "math_result": None, "trace": ["math_handler_fail"]
        }
        
    m_state: MathState = {
        "expression": params.get("expression"),
        "result": None, "error": None, "trace": []
    }
    
    # Run the calc tool
    res_math = await calculate_math(m_state)
    m_state.update(res_math)
    
    if m_state.get("error"):
        return {
            "messages": [AIMessage(content=f"Wait, I can't calculate that: {m_state['error']}")],
            "math_result": None, "trace": ["math_handler_val_failed"]
        }
    
    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=f"Your result is {m_state['result']}")],
        "math_result": {
            "result": m_state["result"], "expression": m_state["expression"]
        },
        "trace": current_trace + ["math_handler_complete"]
    }

math_workflow = _build_math_graph().compile()
