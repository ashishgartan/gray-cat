"""Central graph registry for the AI service.

This module is the single source of truth for the compiled graphs exposed to
FastAPI and LangGraph Studio.
"""

from graphs.bmi_graph import bmi_workflow
from graphs.chat_graph import chat_workflow, chat_workflow_studio
from graphs.email_graph import email_workflow
from graphs.math_graph import math_workflow
from graphs.weather_graph import weather_workflow
from graphs.web_search_graph import web_search_workflow

# Studio-facing graph exports
chat = chat_workflow_studio
bmi = bmi_workflow
email = email_workflow
math = math_workflow
weather = weather_workflow
web_search = web_search_workflow

# Runtime-facing graph exports
__all__ = [
    "chat",
    "bmi",
    "email",
    "math",
    "weather",
    "web_search",
    "chat_workflow",
    "chat_workflow_studio",
    "bmi_workflow",
    "email_workflow",
    "math_workflow",
    "weather_workflow",
    "web_search_workflow",
]
