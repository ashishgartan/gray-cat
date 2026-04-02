from pathlib import Path
from langgraph.checkpoint.memory import MemorySaver

# Global checkpointer (Memory-only as requested)
checkpointer = MemorySaver()

def sync_memory_service():
    """No-op for MemorySaver."""
    print(f"--- [MEMORY SYSTEM] --- Using in-memory storage.")
