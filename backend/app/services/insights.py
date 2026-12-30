"""Smart insights over transactions: comparisons, anomalies, forecast."""
from collections import defaultdict

def _month_key(d): return d.isoformat()[:7]

def insights(rows, month):
    """rows: all user transactions; month: 'YYYY-MM' focus month."""
    by_month = defaultdict(lambda: {"income": 0, "expense": 0, "saving": 0})
    cat_month = defaultdict(float)      # (month, category) -> expense
    sub_month = defaultdict(float)
    for t in rows:
        mk = _month_key(t.date)
        by_month[mk][t.type] += t.amount
        if t.type == "expense":
            cat_month[(mk, t.category)] += t.amount
            sub_month[(mk, t.category, t.subcategory or "אחר")] += t.amount
    months_sorted = sorted(by_month)
    prev = None
    if month in months_sorted:
        i = months_sorted.index(month)
        prev = months_sorted[i - 1] if i > 0 else None
    cur, prv = by_month.get(month, {"income":0,"expense":0,"saving":0}), by_month.get(prev, {"income":0,"expense":0,"saving":0})
    def pct(a, b): return round((a - b) / b * 100) if b else None
    # category movers vs previous month
    cats = {c for (m, c) in cat_month if m in (month, prev)}
    movers = []
    for c in cats:
        now, before = cat_month.get((month, c), 0), cat_month.get((prev, c), 0)
        if now != before:
            movers.append({"category": c, "now": now, "before": before,
                           "change": now - before, "change_pct": pct(now, before)})
    movers.sort(key=lambda x: -abs(x["change"]))
    # top subcategories this month
    top_subs = sorted(
        [{"category": c, "subcategory": s, "amount": v}
         for (m, c, s), v in sub_month.items() if m == month],
        key=lambda x: -x["amount"])[:5]
    # average of last 3 months before focus (for forecast)
    hist = [m for m in months_sorted if m < month][-3:]
    avg_expense = sum(by_month[m]["expense"] for m in hist) / len(hist) if hist else None
    avg_income = sum(by_month[m]["income"] for m in hist) / len(hist) if hist else None
    # last-6-months trend ending at focus month
    trend_months=[m for m in months_sorted if m<=month][-6:]
    monthly_trend=[{"month":m, **by_month[m],
                    "net": by_month[m]["income"]-by_month[m]["expense"]} for m in trend_months]
    # weekday spending pattern (0=Sunday .. 6=Saturday, Israeli week)
    weekday=[0.0]*7; weekday_count=[0]*7
    for t in rows:
        if _month_key(t.date)==month and t.type=="expense":
            wd=(t.date.weekday()+1)%7
            weekday[wd]+=t.amount; weekday_count[wd]+=1
    # biggest single expenses this month
    biggest = sorted([t for t in rows if _month_key(t.date) == month and t.type == "expense"],
                     key=lambda t: -t.amount)[:5]
    return {
        "month": month, "previous_month": prev,
        "comparison": {
            "current": {k: round(v,2) for k,v in cur.items()},
            "previous": {k: round(v,2) for k,v in prv.items()},
            "net_current": round(cur["income"]-cur["expense"]-cur["saving"],2),
            "net_previous": round(prv["income"]-prv["expense"]-prv["saving"],2),
            "net_change": round((cur["income"]-cur["expense"]-cur["saving"])-(prv["income"]-prv["expense"]-prv["saving"]),2),
        },
        "income_change_pct": pct(cur["income"], prv["income"]),
        "expense_change_pct": pct(cur["expense"], prv["expense"]),
        "saving_rate": round(cur["saving"] / cur["income"] * 100) if cur["income"] else 0,
        "category_movers": movers[:5],
        "top_subcategories": top_subs,
        "avg_expense_3m": avg_expense, "avg_income_3m": avg_income,
        "forecast_balance": (avg_income - avg_expense) if hist else None,
        "biggest_expenses": [{"note": t.note, "category": t.category,
                              "subcategory": t.subcategory or "", "amount": t.amount,
                              "date": t.date.isoformat()} for t in biggest],
        "daily_average_expense": round(cur["expense"] / 30, 2),
        "monthly_trend": monthly_trend,
        "weekday_expense": [{"weekday": i, "amount": round(weekday[i],2),
                             "count": weekday_count[i]} for i in range(7)],
    }
