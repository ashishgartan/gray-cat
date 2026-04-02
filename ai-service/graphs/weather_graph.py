from langgraph.graph import StateGraph, START, END
from langsmith import traceable
from state.agent_state import WeatherState
from tools.weather import fetch_weather_logic

# ─── Nodes ────────────────────────────────────────────────────────────────────

@traceable(name="node:fetch_weather")
async def fetch_weather_node(state: WeatherState) -> dict:
    """Fetch weather data from wttr.in/location?format=j1 (Async)."""
    return await fetch_weather_logic(state)


# ─── Build Graph ──────────────────────────────────────────────────────────────

def _build_weather_graph() -> StateGraph:
    graph = StateGraph(WeatherState)
    graph.add_node("fetch_weather", fetch_weather_node)
    graph.add_edge(START, "fetch_weather")
    graph.add_edge("fetch_weather", END)
    return graph

# ─── Handler for Chat Orchestrator ───

@traceable(name="handler:weather")
async def weather_handler(state: dict) -> dict:
    """Execute the Weather tool logic (Bridge from ChatState)."""
    from langchain_core.messages import AIMessage
    
    params = state.get("tool_params", {}).get("weather")
    if not params or not params.get("location"):
        return {
            "messages": [AIMessage(content="I'd be happy to check the forecast. Which city or region would you like?")],
            "weather_result": None, "trace": ["weather_handler_fail"]
        }
        
    w_state: WeatherState = {
        "location": params.get("location"),
        "weather": None, "error": None, "trace": []
    }
    
    # Run the weather tool
    res_weather = await fetch_weather_logic(w_state)
    w_state.update(res_weather)
    
    if w_state.get("error"):
        return {
            "messages": [AIMessage(content=f"Wait, I can't check that: {w_state['error']}")],
            "weather_result": None, "trace": ["weather_handler_val_failed"]
        }
    
    current_trace = state.get("trace", [])
    weather_out = w_state["weather"]
    return {
        "messages": [AIMessage(content=f"Current weather in {weather_out['location']} is {weather_out['temp']}°C with {weather_out['condition']}. Humidity is {weather_out['humidity']}%.")],
        "weather_result": weather_out,
        "trace": current_trace + ["weather_handler_complete"]
    }

weather_workflow = _build_weather_graph().compile()
