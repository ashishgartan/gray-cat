import os

from dotenv import load_dotenv

load_dotenv()

# Read config at module level — safe because we're only reading strings, not
# creating the client yet.
groq_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")  # Bug #8 fixed: was deprecated mixtral

# Lazy singleton — the Groq client is created on first use so that a missing
# key crashes the *request* (returns HTTP 500) instead of crashing the server
# process on startup (Bug #2 fixed).
_async_client = None


def get_async_client():
    global _async_client
    if _async_client is None:
        from groq import AsyncGroq
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError("GROQ_API_KEY is required to call Groq.")
        _async_client = AsyncGroq(api_key=api_key)
    return _async_client





async def generate_chat_response(messages: list[dict[str, str]]):
    """Call Groq with a full message history (Async)."""
    client = get_async_client()
    return await client.chat.completions.create(model=groq_model, messages=messages)


async def stream_chat_response(messages: list[dict[str, str]]):
    """Call Groq with a full message history and stream the response."""
    client = get_async_client()
    stream = await client.chat.completions.create(
        model=groq_model,
        messages=messages,
        stream=True,
    )
    async for chunk in stream:
        content = chunk.choices[0].delta.content
        if content:
            yield content


async def generate_from_groq(content: str):
    """Wrapper for single-turn messages (Async)."""
    messages = [
        {"role": "system", "content": "You are Blue Gray Cat, a helpful and efficient health/productivity assistant. You speak with a professional yet sharp and witty tone. Keep your responses concise and focused."},
        {"role": "user", "content": content},
    ]
    return await generate_chat_response(messages)
