from langchain_core.messages import AIMessage
from langsmith import traceable

from state.agent_state import MathState
from tools.math import calculate_math


@traceable(name="handler:math")
async def math_handler(state: dict) -> dict:
    """Execute the Math tool logic (Bridge from ChatState)."""
    params = state.get("tool_params", {}).get("math")
    if not params or not params.get("expression"):
        return {
            "messages": [
                AIMessage(
                    content="I'm ready for the calculation. Could you please provide the arithmetic expression?"
                )
            ],
            "math_result": None,
            "trace": ["math_handler_fail"],
        }

    math_state: MathState = {
        "expression": params.get("expression"),
        "result": None,
        "error": None,
        "trace": [],
    }
    math_state.update(await calculate_math(math_state))

    if math_state.get("error"):
        return {
            "messages": [AIMessage(content=f"Wait, I can't calculate that: {math_state['error']}")],
            "math_result": None,
            "trace": ["math_handler_val_failed"],
        }

    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=f"Your result is {math_state['result']}")],
        "math_result": {
            "result": math_state["result"],
            "expression": math_state["expression"],
        },
        "trace": current_trace + ["math_handler_complete"],
    }
