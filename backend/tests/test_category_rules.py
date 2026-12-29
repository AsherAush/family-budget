"""Learned categorization: learn on manual edit, apply on import, isolation."""
import os, tempfile, uuid
os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mktemp(suffix='.db')}")
from fastapi.testclient import TestClient
from app.main import app
from approval_helpers import register_approved_token
from app.services.category_rules import match_rules, normalize_pattern

c = TestClient(app)

def user():
    email = f"rules-{uuid.uuid4().hex[:8]}@test.com"
    tok = register_approved_token(c, email)
    return {'Authorization': 'Bearer ' + tok}

def add_tx(h, note, category='סופר, מזון ופארם', subcategory='קניות בסופר'):
    return c.post('/transactions', json={'type': 'expense', 'category': category,
                  'subcategory': subcategory, 'amount': 100, 'note': note,
                  'date': '2026-12-01'}, headers=h).json()

def import_bank(h, desc, amount=-55, day='02'):
    csv = f'תאריך,תיאור,סכום\n{day}/12/2026,{desc},{amount}\n'
    r = c.post('/import/bank-csv', files={'file': ('b.csv', csv.encode())}, headers=h)
    assert r.json()['created'] == 1, r.json()
    return [t for t in c.get('/transactions', headers=h).json() if t['note'] == desc][0]

def test_learn_on_edit_and_apply_on_bank_import():
    h = user()
    tx = add_tx(h, 'שופרסל דיל')
    # Saving with a name already teaches the smart field.
    assert len(c.get('/category-rules', headers=h).json()) == 1
    # User corrects the auto-category: for them this is eating out.
    c.patch(f"/transactions/{tx['id']}",
            json={'category': 'פנאי ובילויים', 'subcategory': 'מסעדות'}, headers=h)
    rules = c.get('/category-rules', headers=h).json()
    assert len(rules) == 1
    assert rules[0]['pattern'] == 'שופרסל דיל'
    assert (rules[0]['type'], rules[0]['category'], rules[0]['subcategory']) == \
        ('expense', 'פנאי ובילויים', 'מסעדות')
    # Future import (contains-match: extra branch suffix) uses the learned rule,
    # not the generic supermarket keyword rule.
    imported = import_bank(h, 'שופרסל דיל סניף 12')
    assert (imported['category'], imported['subcategory']) == ('פנאי ובילויים', 'מסעדות')

def test_no_learning_without_classification_change():
    h = user()
    tx = add_tx(h, 'רמי לוי')
    before = c.get('/category-rules', headers=h).json()
    assert len(before) == 1  # learned on create
    c.patch(f"/transactions/{tx['id']}", json={'amount': 42}, headers=h)
    c.patch(f"/transactions/{tx['id']}",
            json={'category': 'סופר, מזון ופארם', 'subcategory': 'קניות בסופר'}, headers=h)
    assert c.get('/category-rules', headers=h).json() == before

def test_relearn_overwrites_same_pattern():
    h = user()
    tx = add_tx(h, 'ויקטורי')
    c.patch(f"/transactions/{tx['id']}",
            json={'category': 'פנאי ובילויים', 'subcategory': 'מסעדות'}, headers=h)
    c.patch(f"/transactions/{tx['id']}",
            json={'category': 'אחרות / חריגות', 'subcategory': 'אחר'}, headers=h)
    rules = c.get('/category-rules', headers=h).json()
    assert len(rules) == 1 and rules[0]['category'] == 'אחרות / חריגות'

def test_cross_user_isolation_and_delete_rule():
    h1, h2 = user(), user()
    tx = add_tx(h1, 'יוחננוף')
    c.patch(f"/transactions/{tx['id']}",
            json={'category': 'פנאי ובילויים', 'subcategory': 'מסעדות'}, headers=h1)
    rule_id = c.get('/category-rules', headers=h1).json()[0]['id']
    # Other user: no rules, generic categorization, cannot delete h1's rule.
    assert c.get('/category-rules', headers=h2).json() == []
    assert import_bank(h2, 'יוחננוף')['category'] == 'סופר, מזון ופארם'
    assert c.delete(f'/category-rules/{rule_id}', headers=h2).status_code == 404
    # Owner deletes: rule gone, next import falls back to generic rules.
    assert c.delete(f'/category-rules/{rule_id}', headers=h1).json() == {'ok': True}
    assert c.get('/category-rules', headers=h1).json() == []
    assert import_bank(h1, 'יוחננוף', amount=-77, day='03')['category'] == 'סופר, מזון ופארם'
    assert c.delete(f'/category-rules/{rule_id}', headers=h1).status_code == 404

def test_learned_rule_applies_on_invoice_import():
    h = user()
    tx = add_tx(h, 'קפה גרג', category='פנאי ובילויים', subcategory='בתי קפה')
    c.patch(f"/transactions/{tx['id']}", json={'subcategory': 'מסעדות'}, headers=h)
    invoice = 'חשבונית קפה גרג\nתאריך 28/12/2026\nסה"כ לתשלום 80.00\n'
    r = c.post('/import/invoice',
               files={'file': (f'inv-{uuid.uuid4().hex[:6]}.txt', invoice.encode())}, headers=h)
    assert r.json()['status'] == 'created', r.json()
    assert r.json()['transaction']['subcategory'] == 'מסעדות'

def test_normalize_and_match_units():
    assert normalize_pattern('  Shufersal-Deal!! ') == 'shufersal deal'
    class R:  # minimal rule stand-in
        def __init__(s, p, cat): s.pattern, s.type, s.category, s.subcategory = p, 'expense', cat, ''
    rules = [R('שופרסל', 'short'), R('שופרסל דיל', 'long'), R('גז', 'gas')]
    assert match_rules(rules, 'שופרסל דיל סניף 1')[1] == 'long'   # longest contains wins
    assert match_rules(rules, 'שופרסל')[1] == 'short'              # exact wins
    assert match_rules(rules, 'גז')[1] == 'gas'                    # short pattern: exact ok
    assert match_rules(rules, 'חברת גז בעמ') is None               # short pattern: no contains
    assert match_rules(rules, 'משהו אחר') is None
    assert match_rules([], 'שופרסל') is None
