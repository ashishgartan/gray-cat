# How to Use Your MCP Server

You have successfully created a Model Context Protocol (MCP) server using the official Python SDK and FastMCP. Here is how you can develop, test, and use it.

## 1. Directory Structure
Your MCP server is located at `/Users/ashishgartan/Projects/AI/project-s25-2000/mcp-server`.
It contains:
- `pyproject.toml`: The configuration and dependencies (including the `mcp` library).
- `server.py`: Your MCP server application containing predefined tools and prompts.

## 2. Running the Server

MCP servers typically run as background processes and communicate via standard input/output (`stdio`) using JSON-RPC instead of HTTP.

To run it locally in your terminal:
```bash
cd /Users/ashishgartan/Projects/AI/project-s25-2000/mcp-server
source .venv/bin/activate
python server.py
```
*Note: Once running, it will listen to standard input for incoming JSON-RPC messages.*

## 3. Connecting an MCP Client

The true power of MCP is connecting it to an AI client so the LLM can seamlessly leverage your tools.

### Claude Desktop (Connecting Locally)
If you use the Anthropic Claude Desktop app, you can easily integrate this server. Update your Claude Desktop configuration file (typically at `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS) with the following block:

```json
{
  "mcpServers": {
    "BGC-MCP-Server": {
      "command": "/Users/ashishgartan/Projects/AI/project-s25-2000/mcp-server/.venv/bin/python",
      "args": ["/Users/ashishgartan/Projects/AI/project-s25-2000/mcp-server/server.py"]
    }
  }
}
```
*Once added, completely restart Claude Desktop. The model will then automatically have access to the `hello` tool, the `system://info` resource, and the `review_code` prompt.*

## 4. Expanding the Server

You can easily add new capabilities inside `server.py` using `FastMCP` decorators:

### Adding Tools 
Tools are functions the LLM can actively call to perform tasks or retrieve live data.
```python
@mcp.tool()
def get_weather(city: str) -> str:
    """Returns the weather for a city."""
    return f"The weather in {city} is sunny."
```

### Adding Prompts
Prompts are reusable prompt templates that guide the AI.
```python
@mcp.prompt()
def translate_prompt(text: str, language: str) -> str:
    """Template for translation tasks."""
    return f"Please translate the following text into {language}:\n\n{text}"
```

### Adding Resources
Resources expose context or files as URI paths to the AI model.
```python
@mcp.resource("config://app")
def get_app_config() -> str:
    """Provides internal configuration context."""
    return '{"environment": "production", "version": "1.0"}'
```
