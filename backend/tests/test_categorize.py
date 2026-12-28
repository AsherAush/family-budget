import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from app.categorize import categorize

def test_supermarket():
    assert categorize("שופרסל דיל", -320) == ("expense", "סופר, מזון ופארם")
def test_salary():
    assert categorize("משכורת חודשית", 12000)[0] == "income"
def test_unknown_expense():
    assert categorize("משהו לא מוכר", -50) == ("expense", "אחרות / חריגות")
