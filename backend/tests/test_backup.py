"""Full backup export/import: roundtrip, merge dedupe, replace, safety."""
import os, tempfile, uuid
os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mktemp(suffix='.db')}")
from fastapi.testclient import TestClient
from app.main import app

c = TestClient(app)


def user():
    email = f"backup-{uuid.uuid4().hex[:8]}@test.com"
    tok = c.post('/auth/register', json={'email': email, 'password': 'password123'}).json()['access_token']
    return {'Authorization': 'Bearer ' + tok}


def seed(h):
    c.post('/transactions', json={'type': 'income', 'category': 'הכנסות',
           'subcategory': 'משכורת 1', 'amount': 10000, 'note': 'משכורת',
           'date': '2026-12-01'}, headers=h)
    c.post('/budgets', json={'category': 'סופר, מזון ופארם', 'subcategory': '',
           'monthly_limit': 2000}, headers=h)
    c.post('/recurring', json={'type': 'expense', 'category': 'דיור',
           'subcategory': 'שכירות', 'amount': 3000, 'note': 'שכירות',
           'day_of_month': 5, 'active': True}, headers=h)
    c.post('/goals', json={'name': 'חופשה', 'target_amount': 5000,
           'saved_amount': 1000}, headers=h)
    c.post('/balance', json={'kind': 'asset', 'name': 'עו"ש', 'amount': 7000}, headers=h)


def test_export_import_roundtrip_and_merge_dedupe():
    h = user(); seed(h)
    backup = c.get('/backup/export', headers=h).json()
    assert backup['version'] == 1 and backup['exported_at']
    assert 'password' not in str(backup)
    assert len(backup['data']['transactions']) == 1
    # Merge into same account: everything is a duplicate.
    r = c.post('/backup/import', json={'mode': 'merge', 'backup': backup}, headers=h)
    assert r.status_code == 200, r.text
    counts = r.json()['counts']
    assert all(v['imported'] == 0 for v in counts.values())
    assert counts['transactions']['skipped'] == 1
    # Restore into a fresh account (deleted-everything scenario).
    h2 = user()
    r = c.post('/backup/import', json={'mode': 'merge', 'backup': backup}, headers=h2)
    assert r.json()['counts']['transactions']['imported'] == 1
    assert c.get('/summary/2026-12', headers=h2).json()['income'] == 10000
    assert c.get('/goals', headers=h2).json()[0]['name'] == 'חופשה'
    # Replace: extra row disappears, backup state restored.
    c.post('/transactions', json={'type': 'expense', 'category': 'דיור',
           'subcategory': '', 'amount': 99, 'note': 'extra',
           'date': '2026-12-02'}, headers=h2)
    r = c.post('/backup/import', json={'mode': 'replace', 'backup': backup}, headers=h2)
    assert r.json()['counts']['transactions'] == {'imported': 1, 'skipped': 0}
    txs = c.get('/transactions', headers=h2).json()
    assert len(txs) == 1 and txs[0]['note'] == 'משכורת'
    # Invalid backup changes nothing (atomic validation).
    bad = {'version': 1, 'data': {'transactions': [
        {'type': 'nope', 'category': 'x', 'amount': 1, 'date': '2026-12-01'}]}}
    r = c.post('/backup/import', json={'mode': 'replace', 'backup': bad}, headers=h2)
    assert r.status_code == 422
    assert len(c.get('/transactions', headers=h2).json()) == 1
    r = c.post('/backup/import', json={'mode': 'bogus', 'backup': bad}, headers=h2)
    assert r.status_code == 422


