from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_other_file_type_returns_415():
    response = client.post(
        "/parse",
        files={"file": ("text.txt", b"This is a normal text file", "text/plain")},
    )
    assert response.status_code == 415