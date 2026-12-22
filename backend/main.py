from fastapi import FastAPI, Form, UploadFile, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from services.pdf_to_text import pdf_to_text, PDFException
from services.extractor import extract_syllabus
from services.json_to_ics import json_to_ics
from schemas import Syllabus,  Deadline
from google.genai import errors
import os
from dotenv import load_dotenv
from typing import Annotated

load_dotenv()

app = FastAPI()
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

MAX_FILE_SIZE = 2 * 1024 * 1024

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/parse", response_model=Syllabus)
def parse(file: UploadFile, start_date: Annotated[str, Form()]):
    # Check if file is too large and limit upload size to MAX_FILE_SIZE
    contents = file.file.read(MAX_FILE_SIZE + 1)
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large, upload a smaller file.")

    # Check to see if it's a real PDF file
    if contents[:5] != b"%PDF-":
        raise HTTPException(status_code=415, detail="File is not a valid pdf, upload another syllabus.")

    try:
        syllabus_text = pdf_to_text(contents)
    except PDFException as e:
        raise HTTPException(status_code=422, detail=str(e))

    try:
        extracted_syllabus = extract_syllabus(syllabus_text, start_date)
    except (errors.ClientError, errors.ServerError, errors.APIError) as e:
        if e.code == 503:
            extracted_syllabus = extract_syllabus(syllabus_text, start_date)
        else:
            raise HTTPException(status_code=e.code, detail=e.message)

    if len(extracted_syllabus.deadlines) == 0:
        raise HTTPException(status_code=404, detail="No deadlines found in syllabus, try again or submit another syllabus")

    return extracted_syllabus

@app.post("/download")
def export_ics(deadlines: list[Deadline]):
    if deadlines is None or len(deadlines) == 0:
        raise HTTPException(status_code=404, detail="No deadlines found in syllabus, try again or submit another syllabus")

    calendar = json_to_ics(deadlines)

    return Response(
        content=calendar,
        media_type="text/calendar",
        headers={
            "Content-Disposition": 'attachment; filename="deadlines.ics"'
        }
    )
    