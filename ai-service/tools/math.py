import numexpr
from langsmith import traceable
from state.agent_state import MathState

@traceable(name="tool:safe_calculator")
async def calculate_math(state: MathState) -> dict:
    """Safe arithmetic expression evaluation using numexpr."""
    expr = state.get("expression")
    if not expr:
        return {"error": "No expression provided.", "trace": ["math_failed"]}
        
    try:
        # Safe evaluation with limited environment
        result = numexpr.evaluate(expr, local_dict={}, global_dict={}).item()
        return {
            "result": result,
            "error": None,
            "trace": ["math_complete"]
        }
    except Exception as exc:
        return {
            "result": None,
            "error": f"Calculation error: {exc}",
            "trace": ["math_error"]
        }
