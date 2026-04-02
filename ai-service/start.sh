#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ── 1. Virtual environment ────────────────────────────────────────────────────
VENV_DIR="$SCRIPT_DIR/.venv"

if [ ! -d "$VENV_DIR" ]; then
  echo "🔧  Creating virtual environment..."
  python3 -m venv "$VENV_DIR"
fi

source "$VENV_DIR/bin/activate"

# ── 2. Dependencies ───────────────────────────────────────────────────────────
echo "📦  Installing / verifying dependencies..."
pip install -q -r requirements.txt

# ── 3. Environment check ──────────────────────────────────────────────────────
if [ ! -f "$SCRIPT_DIR/.env" ]; then
  echo "⚠️   No .env file found. Copy .env.example and fill in GROQ_API_KEY."
  exit 1
fi

# ── 4. Start the server ───────────────────────────────────────────────────────
HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-8002}"

echo "🚀  Starting AI service on http://$HOST:$PORT"
exec uvicorn main:app --host "$HOST" --port "$PORT" --reload
