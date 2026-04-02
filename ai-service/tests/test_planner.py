import unittest

from langchain_core.messages import HumanMessage

from nodes.planner import planner_node


class PlannerTests(unittest.IsolatedAsyncioTestCase):
    async def test_current_events_query_routes_to_web_search(self):
        result = await planner_node(
            {
                "messages": [HumanMessage(content="usa iran war")],
                "next": None,
                "tool_params": None,
                "bmi_result": None,
                "weather_result": None,
                "web_search_result": None,
                "email_result": None,
                "math_result": None,
                "trace": [],
            }
        )
        self.assertEqual(result["next"], "web_search_handler")
        self.assertEqual(result["tool_params"]["web_search"]["query"], "usa iran war")

    async def test_current_weather_query_does_not_short_circuit_to_web_search(self):
        result = await planner_node(
            {
                "messages": [HumanMessage(content="current weather in San Francisco")],
                "next": None,
                "tool_params": None,
                "bmi_result": None,
                "weather_result": None,
                "web_search_result": None,
                "email_result": None,
                "math_result": None,
                "trace": [],
            }
        )
        self.assertNotEqual(result["next"], "web_search_handler")


if __name__ == "__main__":
    unittest.main()
