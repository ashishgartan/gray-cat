from mcp.server.fastmcp import FastMCP

# Initialize the FastMCP server
# FastMCP provides an easy-to-use API for creating MCP servers
mcp = FastMCP("BGC-MCP-Server")

@mcp.tool()
def hello(name: str) -> str:
    """Say hello to a given user.

    Args:
        name: The name of the user to greet.
    """
    return f"Hello, {name}! This response is coming from the MCP server."

@mcp.resource("system://info")
def get_system_info() -> str:
    """Provide some basic system context via an MCP resource."""
    return "This is a basic MCP server running locally to provide tools and context."

@mcp.prompt()
def review_code(code: str) -> str:
    """A prompt template for reviewing code."""
    return f"Please review the following code and provide feedback on bugs and improvements:\n\n{code}"

if __name__ == "__main__":
    # FastMCP automatically defaults to stdio transport, which is what MCP clients expect
    print("Starting MCP Server...", flush=True)
    mcp.run(transport='stdio')
