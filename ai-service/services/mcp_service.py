import inspect
from mcp.client.stdio import stdio_client, StdioServerParameters
from mcp.client.session import ClientSession

# Path to the virtual environment and server we created
SERVER_CMD = "/Users/ashishgartan/Projects/AI/project-s25-2000/mcp-server/.venv/bin/python"
SERVER_ARGS = ["/Users/ashishgartan/Projects/AI/project-s25-2000/mcp-server/server.py"]

async def execute_mcp_tool(tool_name: str, arguments: dict):
    """
    Connects to the local MCP server over standard I/O, invokes a tool, 
    and returns the string result.
    """
    server_params = StdioServerParameters(
        command=SERVER_CMD,
        args=SERVER_ARGS,
    )

    # Note: Connecting on the fly for each call may introduce latency. 
    # For production, this session can be managed via app lifespan.
    async with stdio_client(server_params) as (read_stream, write_stream):
        async with ClientSession(read_stream, write_stream) as session:
            await session.initialize()
            
            # Execute tool
            try:
                result = await session.call_tool(tool_name, arguments=arguments)
                if result.isError:
                    return f"Error from MCP server: {result.content}"
                
                # result.content is typically a list of content blocks
                text_content = [item.text for item in result.content if item.type == "text"]
                return "\n".join(text_content)
            except Exception as e:
                return f"Failed to execute MCP tool: {str(e)}"
