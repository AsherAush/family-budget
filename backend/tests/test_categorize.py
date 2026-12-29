import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from app.services.categorize import categorize

def test_supermarket():
    assert categorize("שופרסל דיל", -320) == ("expense", "סופר, מזון ופארם", "קניות בסופר")
def test_salary():
    assert categorize("משכורת חודשית", 12000) == ("income", "הכנסות", "משכורת 1")
def test_unknown_expense():
    assert categorize("משהו לא מוכר", -50) == ("expense", "אחרות / חריגות", "אחר")
def test_fuel_subcategory():
    assert categorize("דלק פז", -200)[2] == "דלק"

from app.services.categorize import suggest_category

def test_suggest_known_stores():
    assert suggest_category("אושר עד")["subcategory"] == "קניות בסופר"
    assert suggest_category("סופר פארם")["subcategory"] == "רשתות פארם"
    assert suggest_category("פז")["subcategory"] == "דלק"
    assert suggest_category("פזגז")["subcategory"] == "גז"
    assert suggest_category("רב קו")["category"] == "רכב ותחבורה"
    assert suggest_category("אושר")["confidence"] < 0.9  # partial typing
def test_suggest_unknown_is_none():
    assert suggest_category("משהו לא מוכר בכלל") is None
    assert suggest_category("") is None
