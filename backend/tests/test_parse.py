from fastapi.testclient import TestClient
from main import app, MAX_FILE_SIZE
import pymupdf

client = TestClient(app)

def test_valid_pdf_returns_200():
    doc = pymupdf.open()
    page = doc.new_page()
    page.insert_text((72, 72), "Yay, it's a real pdf")
    data = doc.tobytes()
    doc.close()
    response = client.post(
        "/parse",
        files={"file": ("good.pdf", data, "application/pdf")},
    )
    assert response.status_code == 200

def test_other_file_type_returns_415():
    response = client.post(
        "/parse",
        files={"file": ("text.txt", b"This is a normal text file", "text/plain")},
    )
    assert response.status_code == 415

def test_file_too_large_return_413():
    response = client.post(
        "/parse",
        files={"file": ("large.pdf", b"$PDF-" + b"0" * (MAX_FILE_SIZE + 1), "application/pdf")}
    )
    assert response.status_code == 413

def test_corrupt_pdf_returns_422():
    response = client.post(
        "/parse",
        files={"file": ("corrupted.pdf", b"%PDF-garbage", "application/pdf")},
    )
    assert response.status_code == 422

def test_locked_pdf_returns_422():
    doc = pymupdf.open()
    page = doc.new_page()
    page.insert_text((72, 72), "This pdf is locked")
    data = doc.tobytes(
        encryption=pymupdf.PDF_ENCRYPT_AES_256,
        user_pw="12345678",
    )
    doc.close()
    response = client.post(
        "/parse",
        files={"file": ("locked.pdf", data, "application/pdf")},
    )
    assert response.status_code == 422

def test_scanned_pdf_returns_422():
    doc = pymupdf.open()
    page = doc.new_page()
    data = doc.tobytes()
    doc.close()
    response = client.post(
        "/parse",
        files={"file": ("scanned.pdf", data, "application/pdf")},
    )
    assert response.status_code == 422

