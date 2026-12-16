from pathlib import Path

prompt_path = Path(__file__).parent / "prompt.txt"

def load_prompt():
    with open(prompt_path, "r", encoding="utf-8") as f:
        return f.read()