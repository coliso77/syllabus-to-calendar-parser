import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from schemas import Syllabus
from .load_prompt import load_prompt

# Get prompt for gemini
SYSTEM_PROMPT = load_prompt()

load_dotenv()
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

def _call_llm(syllabus_contents: str, start_date: str):
    syllabus = f"Course starts: {start_date}\n<syllabus>\n{syllabus_contents}\n</syllabus>"

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=syllabus,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=Syllabus,
            temperature=0,
        ),
    )

    return response.parsed

def extract_syllabus(syllabus_text: str, start_date: str):
    response = _call_llm(syllabus_text, start_date)

    return response