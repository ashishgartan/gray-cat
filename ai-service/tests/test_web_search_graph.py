import unittest
from unittest.mock import patch

from graphs.web_search_graph import web_search_workflow


class WebSearchGraphTests(unittest.IsolatedAsyncioTestCase):
    @patch("graphs.web_search_graph.search_web_logic")
    async def test_web_search_graph(self, mock_search_web_logic):
        mock_search_web_logic.return_value = {
            "results": [{"title": "OpenAI", "url": "https://openai.com"}],
            "error": None,
            "trace": ["web_search_success"],
        }
        result = await web_search_workflow.ainvoke(
            {"query": "openai", "results": None, "error": None, "trace": []}
        )
        self.assertEqual(result["results"][0]["title"], "OpenAI")


if __name__ == "__main__":
    unittest.main()
