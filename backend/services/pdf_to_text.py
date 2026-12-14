import pymupdf

class PDFException(Exception):
    """raise for pdf extraction errors"""
    pass

class PDFPasswordProtected(PDFException):
    """raise for pdfs that are password protected"""
    pass

class PDFEmpty(PDFException):
    """raise for pdfs without content"""
    pass

class PDFCorrupted(PDFException):
    """raise for corrupted pdf files"""
    pass

def pdf_to_text(file):
    try:
        with pymupdf.open(stream=file, filetype="pdf") as doc:
            # Check if file is password locked
            if doc.needs_pass:
                raise PDFPasswordProtected

            # Check if pdf is empty
            if doc.page_count == 0:
                raise PDFEmpty
            
            pages = []
            for page in doc:
                text = page.get_text()
                pages.append(text)

        return pages
    # Check for corrupted file
    except pymupdf.FileDataError:
        raise PDFCorrupted