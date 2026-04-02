from langgraph.graph import END, START, StateGraph
from langsmith import traceable

from state.agent_state import WebSearchState
from tools.web_search import search_web_logic


@traceable(name="node:web_search")
async def web_search_node(state: WebSearchState) -> dict:
    """Fetch web search results."""
    return await search_web_logic(state)


def _build_web_search_graph() -> StateGraph:
    graph = StateGraph(WebSearchState)
    graph.add_node("web_search", web_search_node)
    graph.add_edge(START, "web_search")
    graph.add_edge("web_search", END)
    return graph


web_search_workflow = _build_web_search_graph().compile()
