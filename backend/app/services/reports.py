"""Pure report builders over transaction lists (monthly/annual/balance)."""

def monthly_summary(rows):
    total = lambda typ: sum(t.amount for t in rows if t.type == typ)
    by_cat, by_sub = {}, {}
    for t in rows:
        if t.type == "expense":
            by_cat[t.category] = by_cat.get(t.category, 0) + t.amount
        key = (t.category, t.subcategory or "אחר")
        by_sub[key] = by_sub.get(key, 0) + t.amount
    inc, exp, sav = total("income"), total("expense"), total("saving")
    return {"income": inc, "expense": exp, "saving": sav, "balance": inc - exp - sav,
            "saving_rate": round(sav / inc * 100) if inc else 0,
            "by_category": sorted(by_cat.items(), key=lambda x: -x[1]),
            "by_subcategory": [[c, sub, v] for (c, sub), v in sorted(by_sub.items(), key=lambda x: -x[1])]}

def annual_summary(rows, year):
    months, cum_saving, cum_net = [], 0, 0
    for m in range(1, 13):
        mr = [t for t in rows if t.date.month == m]
        inc = sum(t.amount for t in mr if t.type == "income")
        exp = sum(t.amount for t in mr if t.type == "expense")
        sav = sum(t.amount for t in mr if t.type == "saving")
        cum_saving += sav; cum_net += inc - exp - sav
        months.append({"month": m, "income": inc, "expense": exp, "net": inc - exp,
                       "saving": sav, "cumulative_saving": cum_saving,
                       "saving_rate": round(sav / inc * 100) if inc else 0,
                       "cumulative_net": cum_net})
    by_cat = {}
    for t in rows:
        if t.type == "expense":
            by_cat[t.category] = by_cat.get(t.category, 0) + t.amount
    total_exp = sum(by_cat.values())
    return {"year": year, "months": months,
            "by_category": [[c, v, round(v / total_exp * 100, 1) if total_exp else 0]
                            for c, v in sorted(by_cat.items(), key=lambda x: -x[1])],
            "total_income": sum(m["income"] for m in months),
            "total_expense": total_exp,
            "total_saving": sum(m["saving"] for m in months)}

def balance_summary(items):
    assets = [{"id": i.id, "name": i.name, "amount": i.amount} for i in items if i.kind == "asset"]
    liabilities = [{"id": i.id, "name": i.name, "amount": i.amount} for i in items if i.kind == "liability"]
    total_a = sum(i["amount"] for i in assets)
    total_l = sum(i["amount"] for i in liabilities)
    return {"assets": assets, "liabilities": liabilities, "total_assets": total_a,
            "total_liabilities": total_l, "net_worth": total_a - total_l}
