import functools
from groq import AsyncGroq
from langchain_groq import ChatGroq
from langsmith import traceable
from config.settings import GROQ_API_KEY, GROQ_MODEL, TEMPERATURE

@functools.lru_cache()
def get_async_client() -> AsyncGroq:
    """Lazy-initialization for the Groq Async client: Singleton Pattern."""
    if not GROQ_API_KEY:
        print("--- [CRITICAL] --- GROQ_API_KEY not found in environment.")
    # We return the client even if API_KEY is missing; it will fail at call time.
    return AsyncGroq(api_key=GROQ_API_KEY or "missing_key")

@traceable(name="service:groq_generation")
async def generate_from_groq(prompt: str, model_name: str = GROQ_MODEL, temp: float = TEMPERATURE, json_mode: bool = False):
    """Straight asynchronous completion from Groq for simple text generation tasks."""
    client = get_async_client()
    kwargs = {
        "messages": [{"role": "user", "content": prompt}],
        "model": model_name,
        "temperature": temp,
    }
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}
        
    return await client.chat.completions.create(**kwargs)

def get_chat_model(model_name: str = GROQ_MODEL, temp: float = TEMPERATURE):
    """Get a LangChain-wrapped Groq model instance."""
    return ChatGroq(
        model_name=model_name,
        temperature=temp,
        api_key=GROQ_API_KEY
    )
