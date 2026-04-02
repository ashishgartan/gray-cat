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

weather_workflow = _build_weather_graph().compile()
