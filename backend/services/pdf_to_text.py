from fastapi import HTTPException
import pymupdf

def pdf_to_text(file):
    try:
        with pymupdf.open(stream=file, filetype="pdf") as doc:
            # Check if file is password locked
            if doc.needs_pass:
                raise ValueError("File unaccessable")

            # Check if pdf is empty
            if doc.page_count == 0:
                raise HTTPException(status_code=422, detail="File is empty")
            
            pages = []
            for page in doc:
                text = page.get_text()
                pages.append(text)

        return pages
    # Check for corrupted file
    except pymupdf.FileDataError:
        raise HTTPException(status_code=422, detail="File not readable")