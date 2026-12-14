import pymupdf

class PDFException(Exception):
    """raise for pdf extraction errors"""
    def __init__(self, message:str, reason: str):
        super().__init__(message)
        self.reason = reason

def pdf_to_text(file):
    try:
        with pymupdf.open(stream=file, filetype="pdf") as doc:
            # Check if file is password locked
            if doc.needs_pass:
                raise PDFException("PDF is password protected", reason="locked")

            # Check if pdf is empty
            if doc.page_count == 0:
                raise PDFException("PDF is empty", reason="empty")

            # Check if pdf is scanned
            if doc[0].get_text().strip() is None:
                raise PDFException("This looks like a scanned document, and OCR isn't supported yet. Consider uploading a tex-based document.", reason="scanned")

            pages = []
            for page in doc:
                text = page.get_text()
                pages.append(text)

        return pages
    # Check for corrupted file
    except (pymupdf.FileDataError, RuntimeError):
        raise PDFException("File corrupted", reason="corrupted")