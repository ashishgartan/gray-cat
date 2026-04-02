from langgraph.graph import StateGraph, START, END
from langsmith import traceable
from state.agent_state import BmiState
from tools.bmi import validate_bmi_input, calculate_bmi, generate_bmi_insight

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

# ─── Handler for Chat Orchestrator ───

@traceable(name="handler:bmi")
async def bmi_handler(state: dict) -> dict:
    """Execute the BMI tool logic (Bridge from ChatState)."""
    from langchain_core.messages import AIMessage
    
    params = state.get("tool_params", {}).get("bmi")
    if not params or not params.get("weight_kg") or not params.get("height_cm"):
        return {
            "messages": [AIMessage(content="I'm ready for that BMI check, but I need your weight and height metrics first.")],
            "bmi_result": None, "trace": ["bmi_handler_failed"]
        }
        
    calc_state: BmiState = {
        "weight_kg": params["weight_kg"], "height_cm": params["height_cm"],
        "bmi": None, "category": None, "insight": None, "error": None, "trace": []
    }
    
    # Run the validation tool
    v_res = await validate_bmi_input(calc_state)
    if v_res.get("error"):
        return {
            "messages": [AIMessage(content=f"Wait, I can't calculate that: {v_res['error']}")],
            "bmi_result": None, "trace": ["bmi_handler_val_failed"]
        }

    # Sequentially call tools (Handler logic)
    res_bmi = await calculate_bmi(calc_state)
    calc_state.update(res_bmi)
    res_insight = await generate_bmi_insight(calc_state)
    calc_state.update(res_insight)
    
    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=f"Your current BMI is {calc_state['bmi']} ({calc_state['category']}). {calc_state['insight']}")],
        "bmi_result": {
            "bmi": calc_state["bmi"],
            "category": calc_state["category"],
            "insight": calc_state["insight"],
            "weight_kg": calc_state["weight_kg"],
            "height_cm": calc_state["height_cm"]
        },
        "trace": current_trace + ["bmi_handler_complete"]
    }

bmi_workflow = _build_bmi_graph().compile()
