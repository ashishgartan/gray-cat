from langsmith import traceable
from state.agent_state import BmiState

@traceable(name="tool:validate_bmi_input")
async def validate_bmi_input(state: BmiState) -> dict:
    """Validate weight and height inputs with float coercion."""
    try:
        w_val = float(state.get("weight_kg", 0))
        h_val = float(state.get("height_cm", 0))
    except (ValueError, TypeError):
        return {"error": "Invalid numeric input for weight or height."}

    if w_val <= 0:
        return {"error": "Invalid weight. Must be positive."}
    if h_val <= 0:
        return {"error": "Invalid height. Must be positive."}
    
    return {"error": None, "weight_kg": w_val, "height_cm": h_val}

@traceable(name="tool:calculate_bmi")
async def calculate_bmi(state: BmiState) -> dict:
    """Core BMI math: weight(kg) / height(m)^2"""
    w, h = state["weight_kg"], state["height_cm"]
    height_m = h / 100
    bmi = round(w / (height_m ** 2), 1)
    
    # Categorize
    cat = "Underweight"
    if 18.5 <= bmi < 25: cat = "Healthy"
    elif 25 <= bmi < 30: cat = "Overweight"
    elif bmi >= 30: cat = "Obese"
    
    return {"bmi": bmi, "category": cat, "trace": ["calculate_bmi"]}

@traceable(name="tool:generate_bmi_insight")
async def generate_bmi_insight(state: BmiState) -> dict:
    """Generate a personalized health insight based on BMI category."""
    cat = state.get("category", "Healthy")
    insights = {
        "Underweight": "Consider a balanced diet with more caloric density and strength training.",
        "Healthy": "Your weight is within a statistically healthy range for your height. Maintain your current active lifestyle.",
        "Overweight": "Focus on high-fiber foods and a moderate increase in cardiovascular activity.",
        "Obese": "We recommend consulting a healthcare provider for a structured dietary and exercise plan."
    }
    return {"insight": insights.get(cat, "Maintain a balanced diet."), "trace": ["generate_insight"]}
