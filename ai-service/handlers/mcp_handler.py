from langchain_core.messages import AIMessage
from state.agent_state import ChatState
from services.mcp_service import execute_mcp_tool

async def mcp_handler(state: ChatState) -> dict:
    """
    Takes MCP tool requests from the planner and forwards them to the external MCP server.
    """
    tool_params = state.get("tool_params", {}).get("mcp", {})
    tool_name = tool_params.get("name")
    args = tool_params.get("args", {})
    
    # Send request over to the local MCP server
    result_text = await execute_mcp_tool(tool_name, args)
    
    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=f"[MCP System] Tool '{tool_name}' executed. Result: {result_text}")],
        "mcp_result": {
            "tool_name": tool_name,
            "args": args,
            "result": result_text
        },
        "trace": current_trace + [f"mcp_{tool_name}_complete"],
    }
