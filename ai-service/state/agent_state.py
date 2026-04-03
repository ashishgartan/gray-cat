from typing import TypedDict, Annotated, Sequence, Optional, Union
import operator
from langchain_core.messages import BaseMessage

# --- Core Chat State ---
class ChatState(TypedDict):
    """Overall state for the LangGraph chat orchestrator."""
    messages: Annotated[Sequence[BaseMessage], operator.add]
    next: Optional[str]
    tool_params: Optional[dict]
    bmi_result: Optional[dict]
    weather_result: Optional[dict]
    web_search_result: Optional[dict]
    email_result: Optional[dict]
    math_result: Optional[dict]
    mcp_result: Optional[dict]
    trace: list  # Manual management to allow per-turn reset

# --- Wellness / BMI State ---
class BmiState(TypedDict):
    """State for the BMI Calculation workflow."""
    weight_kg: float
    height_cm: float
    bmi: Optional[float]
    category: Optional[str]
    insight: Optional[str]
    error: Optional[str]
    trace: Annotated[list, operator.add]

# --- Communication / Email State ---
class EmailState(TypedDict):
    """State for the Email Drafting & Sending workflow."""
    prompt: Optional[str]
    recipient: Optional[str]
    subject: Optional[str]
    body: Optional[str]
    feedback: Optional[str]
    status: Optional[str] # drafting, approved, sent, error
    trace: Annotated[list, operator.add]

# --- Math State ---
class MathState(TypedDict):
    """State for safe arithmetic expression evaluation."""
    expression: str
    result: Optional[Union[float, int]]
    error: Optional[str]
    trace: Annotated[list, operator.add]

# --- Weather State ---
class WeatherState(TypedDict):
    """State for weather retrieval via wttr.in."""
    location: str
    weather: Optional[dict]
    error: Optional[str]
    trace: Annotated[list, operator.add]


class WebSearchState(TypedDict):
    """State for simple web search retrieval."""
    query: str
    results: Optional[list[dict]]
    error: Optional[str]
    trace: Annotated[list, operator.add]
