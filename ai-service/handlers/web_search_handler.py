from langchain_core.messages import AIMessage
from langsmith import traceable

from state.agent_state import WebSearchState
from tools.web_search import search_web_logic


@traceable(name="handler:web_search")
async def web_search_handler(state: dict) -> dict:
    """Execute the web search tool logic (Bridge from ChatState)."""
    params = state.get("tool_params", {}).get("web_search")
    if not params or not params.get("query"):
        return {
            "messages": [AIMessage(content="What should I search for?")],
            "web_search_result": None,
            "trace": ["web_search_handler_fail"],
        }

    search_state: WebSearchState = {
        "query": params.get("query"),
        "results": None,
        "error": None,
        "trace": [],
    }
    search_state.update(await search_web_logic(search_state))

    if search_state.get("error"):
        return {
            "messages": [AIMessage(content=f"I couldn't complete that web search: {search_state['error']}")],
            "web_search_result": None,
            "trace": ["web_search_handler_val_failed"],
        }

    results = search_state.get("results") or []
    if results:
        lines = [f"Top search results for '{search_state['query']}':"]
        for idx, item in enumerate(results, start=1):
            extras = []
            if item.get("source"):
                extras.append(item["source"])
            if item.get("published_at"):
                extras.append(item["published_at"])
            meta = f" ({' | '.join(extras)})" if extras else ""
            summary = f" | {item['snippet']}" if item.get("snippet") else ""
            lines.append(f"{idx}. {item['title']}{meta} - {item['url']}{summary}")
        content = "\n".join(lines)
    else:
        content = f"No search results found for '{search_state['query']}'."

    current_trace = state.get("trace", [])
    current_trace = state.get("trace", [])
    return {
        "messages": [AIMessage(content=content)],
        "web_search_result": {
            "query": search_state["query"],
            "results": results,
        },
        "trace": current_trace + ["web_search_handler_complete"],
    }
