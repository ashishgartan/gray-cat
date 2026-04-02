import unittest

from graphs.bmi_graph import bmi_workflow
from graphs.math_graph import math_workflow


class GraphTests(unittest.IsolatedAsyncioTestCase):
    async def test_bmi_graph(self):
        result = await bmi_workflow.ainvoke(
            {
                "weight_kg": 67,
                "height_cm": 180,
                "bmi": None,
                "category": None,
                "insight": None,
                "error": None,
                "trace": [],
            }
        )
        self.assertEqual(result["bmi"], 20.7)
        self.assertEqual(result["category"], "Healthy")

    async def test_math_graph(self):
        result = await math_workflow.ainvoke(
            {"expression": "12*13", "result": None, "error": None, "trace": []}
        )
        self.assertEqual(result["result"], 156)


if __name__ == "__main__":
    unittest.main()
