import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

# ─── LLM Configuration ────────────────────────────────────────────────────────
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
TEMPERATURE = float(os.getenv("TEMPERATURE", "0.7"))

# ─── Project Metadata ─────────────────────────────────────────────────────────
PROJECT_NAME = "Blue Gray Cat"
VERSION = "0.0.1"
DESCRIPTION = "AI-powered wellness & communication terminal"
