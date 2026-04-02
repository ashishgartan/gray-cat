import unittest
from unittest.mock import patch

from handlers.bmi_handler import bmi_handler
from handlers.math_handler import math_handler
from handlers.web_search_handler import web_search_handler


class HandlerTests(unittest.IsolatedAsyncioTestCase):
    async def test_bmi_handler(self):
        result = await bmi_handler(
            {
                "tool_params": {"bmi": {"weight_kg": 67, "height_cm": 180}},
                "trace": [],
            }
        )
        self.assertEqual(result["bmi_result"]["bmi"], 20.7)
        self.assertIn("bmi_handler_complete", result["trace"])

    async def test_math_handler(self):
        result = await math_handler(
            {
                "tool_params": {"math": {"expression": "2345324-2345"}},
                "trace": [],
            }
        )
        self.assertEqual(result["math_result"]["result"], 2342979)

    @patch("handlers.web_search_handler.search_web_logic")
    async def test_web_search_handler(self, mock_search_web_logic):
        mock_search_web_logic.return_value = {
            "results": [{"title": "OpenAI", "url": "https://openai.com"}],
            "error": None,
            "trace": ["web_search_success"],
        }
        result = await web_search_handler(
            {
                "tool_params": {"web_search": {"query": "openai"}},
                "trace": [],
            }
        )
        self.assertEqual(result["web_search_result"]["query"], "openai")
        self.assertEqual(result["web_search_result"]["results"][0]["title"], "OpenAI")


if __name__ == "__main__":
    unittest.main()
