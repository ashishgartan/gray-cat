from langchain_core.messages import AIMessage
from langsmith import traceable

from state.agent_state import WeatherState
from tools.weather import fetch_weather_logic


@traceable(name="handler:weather")
async def weather_handler(state: dict) -> dict:
    """Execute the Weather tool logic (Bridge from ChatState)."""
    params = state.get("tool_params", {}).get("weather")
    if not params or not params.get("location"):
        return {
            "messages": [
                AIMessage(content="I'd be happy to check the forecast. Which city or region would you like?")
            ],
            "weather_result": None,
            "trace": ["weather_handler_fail"],
        }

    weather_state: WeatherState = {
        "location": params.get("location"),
        "weather": None,
        "error": None,
        "trace": [],
    }
    weather_state.update(await fetch_weather_logic(weather_state))

    if weather_state.get("error"):
        return {
            "messages": [AIMessage(content=f"Wait, I can't check that: {weather_state['error']}")],
            "weather_result": None,
            "trace": ["weather_handler_val_failed"],
        }

    current_trace = state.get("trace", [])
    weather_out = weather_state["weather"]
    return {
        "messages": [
            AIMessage(
                content=(
                    f"Current weather in {weather_out['location']} is {weather_out['temp']}°C "
                    f"with {weather_out['condition']}. Humidity is {weather_out['humidity']}%."
                )
            )
        ],
        "weather_result": weather_out,
        "trace": current_trace + ["weather_handler_complete"],
    }
