import httpx
import asyncio
from langsmith import traceable
from state.agent_state import WeatherState

@traceable(name="tool:fetch_weather")
async def fetch_weather_logic(state: WeatherState) -> dict:
    """Fetch live weather data from wttr.in with retry logic."""
    location = state.get("location")
    if not location:
        return {"weather": None, "error": "No location provided.", "trace": ["weather_no_loc"]}
    
    attempts = 3
    for i in range(attempts):
        try:
            timeout = httpx.Timeout(5.0, connect=3.0)
            async with httpx.AsyncClient(timeout=timeout) as client:
                response = await client.get(f"https://wttr.in/{location}?format=j1")
                response.raise_for_status()
                data = response.json()
                
                current = data['current_condition'][0]
                location_info = data['nearest_area'][0]
                
                weather_out = {
                    "location": f"{location_info['areaName'][0]['value']}, {location_info['region'][0]['value']}",
                    "condition": current['weatherDesc'][0]['value'],
                    "temp": int(current['temp_C']),
                    "feels_like": int(current['FeelsLikeC']),
                    "humidity": int(current['humidity']),
                    "wind": int(current['windspeedKmph']),
                    "uv": int(current['uvIndex']),
                    "visibility": int(current['visibility'])
                }
                return {
                    "weather": weather_out,
                    "error": None,
                    "trace": ["get_weather_success"]
                }
        except Exception as exc:
            if i < attempts - 1:
                # Wait briefly before retry (exponential backoff)
                await asyncio.sleep(1 * (i + 1))
                continue
                
            return {
                "weather": None,
                "error": f"Weather service is temporarily unresponsive (Error: {exc}). Please try again in a moment.",
                "trace": ["get_weather_failed"]
            }
    
    return {"weather": None, "error": "Exhausted retries", "trace": ["get_weather_exhausted"]}
