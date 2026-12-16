from fastapi import FastAPI, UploadFile, HTTPException
from services.pdf_to_text import pdf_to_text, PDFException
from services.extractor import extract_syllabus
from schemas import Syllabus
from google.genai import errors

app = FastAPI()

MAX_FILE_SIZE = 5 * 1024 * 1024

@app.post("/parse", response_model=Syllabus)
def parse(file: UploadFile):
    # Check if file is too large and limit upload size to MAX_FILE_SIZE
    contents = file.file.read(MAX_FILE_SIZE + 1)
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large")

    # Check to see if it's a real PDF file
    if contents[:5] != b"%PDF-":
        raise HTTPException(status_code=415, detail="File is not a valid pdf")

    try:
        syllabi_texts = pdf_to_text(contents)
    except PDFException as e:
        raise HTTPException(status_code=422, detail=str(e))

    try:
        extracted_syllabus = extract_syllabus(syllabi_texts)
    except (errors.ClientError, errors.ServerError, errors.APIError) as e:
        if e.code == 503:
            extracted_syllabus = extract_syllabus(syllabi_texts)
        else:
            raise HTTPException(status_code=e.code, detail=e.message)

    return extracted_syllabus