from fastapi import FastAPI, UploadFile, HTTPException
from services.pdf_to_text import pdf_to_text

app = FastAPI()

MAX_FILE_SIZE = 5 * 1024 * 1024

@app.post("/parse")
def parse(file: UploadFile):
    header = file.file.read(5)
    file.file.seek(0)
    if header != b"%PDF-":
        raise HTTPException(status_code=415, detail="File is not a valid pdf")

    contents = file.file.read(MAX_FILE_SIZE + 1)
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large")

    syllabi_texts = pdf_to_text(contents)

    return syllabi_texts