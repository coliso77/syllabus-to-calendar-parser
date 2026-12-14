from fastapi import HTTPException
import pymupdf

def pdf_to_text(file):
    try:
        with pymupdf.open(stream=file, filetype="pdf") as doc:
            if not doc.is_pdf or doc.page_count == 0:
                raise HTTPException(status_code=415, detail="File not a valid pdf")
            
            pages = []
            for page in doc:
                text = page.get_text()  # Returns plain text

                pages.append(text)

        return pages
    except pymupdf.FileDataError:
        raise HTTPException(status_code=422, detail="File not readable")