import unittest
from types import SimpleNamespace
from unittest.mock import patch

from tools.bmi import calculate_bmi, generate_bmi_insight, validate_bmi_input
from tools.email import draft_email_logic
from tools.math import calculate_math
from tools.web_search import (
    _extract_real_url,
    _parse_google_news_rss,
    _parse_search_results,
)


class ToolTests(unittest.IsolatedAsyncioTestCase):
    async def test_bmi_tools(self):
        state = {
            "weight_kg": 67,
            "height_cm": 180,
            "bmi": None,
            "category": None,
            "insight": None,
            "error": None,
            "trace": [],
        }
        state.update(await validate_bmi_input(state))
        state.update(await calculate_bmi(state))
        state.update(await generate_bmi_insight(state))
        self.assertEqual(state["bmi"], 20.7)
        self.assertEqual(state["category"], "Healthy")

    async def test_math_tool(self):
        result = await calculate_math({"expression": "12*13", "result": None, "error": None, "trace": []})
        self.assertEqual(result["result"], 156)
        self.assertIsNone(result["error"])

    @patch("tools.email.generate_from_groq")
    async def test_email_tool_draft(self, mock_generate_from_groq):
        mock_generate_from_groq.return_value = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content='{"subject":"Hello","body":"Hi Alice"}'
                    )
                )
            ]
        )

        result = await draft_email_logic(
            {
                "prompt": "write hello to alice@example.com",
                "recipient": "alice@example.com",
                "subject": "",
                "body": "",
                "feedback": "",
                "status": "drafting",
                "trace": [],
            }
        )
        self.assertEqual(result["subject"], "Hello")
        self.assertEqual(result["body"], "Hi Alice")

    async def test_web_search_redirect_url_is_decoded(self):
        href = "//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2Farticle"
        self.assertEqual(_extract_real_url(href), "https://example.com/article")

    async def test_web_search_html_results_are_parsed(self):
        html = """
        <html>
          <body>
            <div class="result">
              <a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2Fone">
                Example <b>One</b>
              </a>
              <a class="result__snippet">Latest update from source one.</a>
            </div>
            <div class="result">
              <a class="result__a" href="https://example.com/two">Example Two</a>
              <div class="result__snippet">Second result summary.</div>
            </div>
          </body>
        </html>
        """
        results = _parse_search_results(html)
        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]["title"], "Example One")
        self.assertEqual(results[0]["url"], "https://example.com/one")
        self.assertEqual(results[0]["snippet"], "Latest update from source one.")
        self.assertEqual(results[1]["url"], "https://example.com/two")
        self.assertEqual(results[1]["snippet"], "Second result summary.")

    async def test_google_news_rss_is_parsed(self):
        xml_text = """
        <rss>
          <channel>
            <item>
              <title>India election update</title>
              <link>https://news.google.com/articles/abc</link>
              <description><![CDATA[Fresh developments from New Delhi.]]></description>
              <source url="https://example.com">Reuters</source>
              <pubDate>Wed, 02 Apr 2026 09:30:00 GMT</pubDate>
            </item>
          </channel>
        </rss>
        """
        results = _parse_google_news_rss(xml_text)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["title"], "India election update")
        self.assertEqual(results[0]["source"], "Reuters")
        self.assertEqual(results[0]["snippet"], "Fresh developments from New Delhi.")
        self.assertEqual(results[0]["published_at"], "2026-04-02T09:30:00+00:00")


if __name__ == "__main__":
    unittest.main()
