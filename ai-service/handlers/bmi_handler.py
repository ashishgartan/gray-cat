from langchain_core.messages import AIMessage
from langsmith import traceable

from state.agent_state import BmiState
from tools.bmi import calculate_bmi, generate_bmi_insight, validate_bmi_input


@traceable(name="handler:bmi")
async def bmi_handler(state: dict) -> dict:
    """Execute the BMI tool logic (Bridge from ChatState)."""
    params = state.get("tool_params", {}).get("bmi")
    if not params or not params.get("weight_kg") or not params.get("height_cm"):
        return {
            "messages": [
                AIMessage(
                    content="I'm ready for that BMI check, but I need your weight and height metrics first."
                )
            ],
            "bmi_result": None,
            "trace": ["bmi_handler_failed"],
        }

    calc_state: BmiState = {
        "weight_kg": params["weight_kg"],
        "height_cm": params["height_cm"],
        "bmi": None,
        "category": None,
        "insight": None,
        "error": None,
        "trace": [],
    }

    validation = await validate_bmi_input(calc_state)
    if validation.get("error"):
        return {
            "messages": [AIMessage(content=f"Wait, I can't calculate that: {validation['error']}")],
            "bmi_result": None,
            "trace": ["bmi_handler_val_failed"],
        }

    calc_state.update(validation)
    calc_state.update(await calculate_bmi(calc_state))
    calc_state.update(await generate_bmi_insight(calc_state))

    current_trace = state.get("trace", [])
    return {
        "messages": [
            AIMessage(
                content=(
                    f"Your current BMI is {calc_state['bmi']} ({calc_state['category']}). "
                    f"{calc_state['insight']}"
                )
            )
        ],
        "bmi_result": {
            "bmi": calc_state["bmi"],
            "category": calc_state["category"],
            "insight": calc_state["insight"],
            "weight_kg": calc_state["weight_kg"],
            "height_cm": calc_state["height_cm"],
        },
        "trace": current_trace + ["bmi_handler_complete"],
    }
