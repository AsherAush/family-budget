import os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
os.environ["DATABASE_URL"] = "sqlite:///" + tempfile.mktemp(suffix=".db")
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def auth_headers():
    r = client.post("/auth/register", json={"email": "t@test.com", "password": "password123"})
    return {"Authorization": "Bearer " + r.json()["access_token"]}

def test_full_flow():
    h = auth_headers()
    csv = "תאריך,תיאור,סכום\n28/12/2026,שופרסל,-320\n01/12/2026,משכורת,12000\n"
    r = client.post("/import/bank-csv", files={"file": ("b.csv", csv.encode())}, headers=h)
    assert r.json() == {"created": 2, "skipped": 0}
    s = client.get("/summary/2026-12", headers=h).json()
    assert s["income"] == 12000 and s["expense"] == 320
    assert ["סופר, מזון ופארם", "קניות בסופר", 320.0] in s["by_subcategory"]
    client.post("/balance", json={"kind": "asset", "name": "עו\"ש", "amount": 5000}, headers=h)
    assert client.get("/balance", headers=h).json()["net_worth"] == 5000
    assert client.get("/annual/2026", headers=h).json()["total_income"] == 12000
    invoice = 'חשבונית שופרסל\nתאריך 28/12/2026\nסה"כ לתשלום 100.00\n'
    r = client.post("/import/invoice", files={"file": ("i.txt", invoice.encode())}, headers=h)
    assert r.json()["status"] == "created"
