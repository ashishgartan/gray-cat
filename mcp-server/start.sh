#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Ensure virtual environment exists
if [ ! -d ".venv" ]; then
  echo "🔧 Creating virtual environment..."
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -e . -q
else
  source .venv/bin/activate
fi

# Run with Inspector UI if --dev flag is passed
if [ "${1:-}" == "--dev" ]; then
    echo "🔍 Starting MCP Inspector GUI for testing tools..."
    mcp dev server.py
else
    echo "🚀 Starting MCP Server (Listening on stdio)..."
    echo "⚠️  Note: The server will hang because it is waiting for JSON-RPC messages from an AI agent via standard input."
    echo "💡 To test your tools in a web browser instead, run: ./start.sh --dev"
    python server.py
fi
