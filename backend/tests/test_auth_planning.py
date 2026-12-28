import os, tempfile
os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mktemp(suffix='.db')}")
from fastapi.testclient import TestClient
from app.main import app

c = TestClient(app)
_n = [0]
def user():
    _n[0] += 1
    email = f"u{_n[0]}@test.com"
    tok = c.post('/auth/register', json={'email': email, 'password': 'password123'}).json()['access_token']
    return email, {'Authorization': 'Bearer ' + tok}

def test_login_and_change_password():
    email, h = user()
    assert c.post('/auth/login', data={'username': email, 'password': 'wrong'}).status_code == 401
    assert c.post('/auth/change-password', json={'current_password': 'x', 'new_password': 'newpassword1'}, headers=h).status_code == 400
    assert c.post('/auth/change-password', json={'current_password': 'password123', 'new_password': 'newpassword1'}, headers=h).status_code == 200
    assert c.post('/auth/login', data={'username': email, 'password': 'newpassword1'}).status_code == 200

def test_forgot_generic_and_reset_bad():
    r = c.post('/auth/forgot-password', json={'email': 'nobody@test.com'})
    assert r.status_code == 200 and r.json()['ok'] is True
    assert c.post('/auth/reset-password', json={'token': 'bad', 'new_password': 'anotherpass1'}).status_code == 400

def test_ownership_and_delete_imported():
    _, h1 = user(); _, h2 = user()
    tx = c.post('/transactions', json={'type':'expense','category':'דיור','subcategory':'חשמל','amount':50,'note':'a','date':'2026-12-01'}, headers=h1).json()
    assert c.delete(f"/transactions/{tx['id']}", headers=h2).status_code == 404
    assert c.patch(f"/transactions/{tx['id']}", json={'amount': 1}, headers=h2).status_code == 404
    csv = 'תאריך,תיאור,סכום\n02/12/2026,שופרסל,-100\n'
    c.post('/import/bank-csv', files={'file': ('b.csv', csv.encode())}, headers=h1)
    assert c.delete('/data/imported', headers=h1).json()['deleted'] == 1
    assert len(c.get('/transactions', headers=h1).json()) == 1

def test_planning_generate_bad_month_and_idempotent():
    _, h = user()
    assert c.post('/recurring/generate/garbage', headers=h).status_code == 422
    c.post('/recurring', json={'type':'expense','category':'דיור','subcategory':'שכר דירה','amount':3000,'day_of_month':1}, headers=h)
    assert c.post('/recurring/generate/2027-02', headers=h).json()['created'] == 1
    assert c.post('/recurring/generate/2027-02', headers=h).json()['created'] == 0

def test_security_headers():
    r = c.get('/health')
    assert r.headers.get('x-content-type-options') == 'nosniff'
    assert r.headers.get('x-frame-options') == 'DENY'

def test_insights_trend_and_weekday():
    _, auth = user(); client = c
    # 2026-12-06 is a Sunday
    client.post("/transactions", headers=auth, json={
        "type":"expense","category":"סופר, מזון ופארם","subcategory":"קניות בסופר",
        "amount":100,"note":"x","date":"2026-12-06"})
    client.post("/transactions", headers=auth, json={
        "type":"income","category":"הכנסות","subcategory":"משכורת 1",
        "amount":1000,"note":"y","date":"2026-11-01"})
    data=client.get("/insights/2026-12", headers=auth).json()
    assert [m["month"] for m in data["monthly_trend"]]==["2026-11","2026-12"]
    assert data["weekday_expense"][0]["amount"]==100
