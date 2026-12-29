"""Smart-field suggest endpoint: dictionary, learned-first, unknown."""
import os, tempfile, uuid
os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mktemp(suffix='.db')}")
from fastapi.testclient import TestClient
from app.main import app
from approval_helpers import register_approved_token

c = TestClient(app)

def user():
    tok = register_approved_token(c, f"suggest-{uuid.uuid4().hex[:8]}@test.com")
    return {'Authorization': 'Bearer ' + tok}

def test_suggest_dictionary_and_unknown():
    h = user()
    r = c.get('/categorize/suggest', params={'q': 'אושר עד'}, headers=h).json()
    assert (r['category'], r['subcategory'], r['source']) == \
        ('סופר, מזון ופארם', 'קניות בסופר', 'dictionary')
    assert c.get('/categorize/suggest', params={'q': 'xyzzy לא מוכר'}, headers=h).json() is None

def test_suggest_learned_wins_and_create_teaches():
    h = user()
    # Save a transaction with a custom store name + classification.
    c.post('/transactions', json={'type': 'expense', 'category': 'פנאי ובילויים',
           'subcategory': 'מסעדות', 'amount': 80, 'note': 'החנות של דוד',
           'date': '2026-12-01'}, headers=h)
    r = c.get('/categorize/suggest', params={'q': 'החנות של דוד'}, headers=h).json()
    assert (r['subcategory'], r['source']) == ('מסעדות', 'learned')
    # Learned beats dictionary for a known store reclassified by user.
    tx = c.post('/transactions', json={'type': 'expense', 'category': 'פנאי ובילויים',
                'subcategory': 'בתי קפה', 'amount': 30, 'note': 'שופרסל',
                'date': '2026-12-01'}, headers=h).json()
    r = c.get('/categorize/suggest', params={'q': 'שופרסל'}, headers=h).json()
    assert (r['subcategory'], r['source']) == ('בתי קפה', 'learned')
