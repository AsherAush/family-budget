"""Learned categorization: remember how *this user* classified a description.

When a user manually re-categorizes a transaction, we store a per-user rule
(normalized note -> type/category/subcategory). On later bank/invoice imports
the learned rules are consulted before the generic keyword rules in
``categorize`` so the user's own correction wins.

Single responsibility: normalization + matching + learning policy live here;
persistence lives in ``CategoryRuleRepository``; HTTP lives in the routers.
"""
import re
import unicodedata

from .categorize import categorize

VALID_TYPES = ("income", "expense", "saving")
# Substring matching is only safe for patterns at least this long; shorter
# patterns (e.g. "גז") must match the whole normalized description.
MIN_CONTAINS_LEN = 3
# Invoice transactions get note "חשבונית: <filename>"; that prefix is ours,
# not part of the vendor description, so it must not enter the pattern.
_NOTE_PREFIXES = ("חשבונית",)

_NON_WORD = re.compile(r"[^\w]+", re.UNICODE)


def normalize_pattern(text: str | None) -> str:
    """Canonical form for matching: case/space/punctuation-insensitive.

    "  Shufersal-Deal!! " and "shufersal deal" normalize identically;
    Hebrew text is unaffected apart from punctuation/whitespace.
    """
    text = unicodedata.normalize("NFKC", text or "").casefold()
    return _NON_WORD.sub(" ", text).strip()


def pattern_from_note(note: str | None) -> str:
    """Normalized pattern to learn from a transaction note ('' = learn nothing)."""
    pattern = normalize_pattern(note)
    for prefix in _NOTE_PREFIXES:
        if pattern == prefix:
            return ""
        if pattern.startswith(prefix + " "):
            pattern = pattern[len(prefix) + 1:]
    return pattern


def match_rules(rules, description: str | None):
    """Best learned classification for ``description``, or None.

    Exact normalized match wins; otherwise the longest pattern that appears
    inside the normalized description (pattern length >= MIN_CONTAINS_LEN),
    so "שופרסל דיל" still matches "שופרסל דיל סניף 12" and a more specific
    rule beats a shorter, more general one.
    """
    text = normalize_pattern(description)
    if not text:
        return None
    contains = None
    for rule in rules:
        if rule.pattern == text:
            return rule.type, rule.category, rule.subcategory or ""
        if len(rule.pattern) >= MIN_CONTAINS_LEN and rule.pattern in text:
            if contains is None or len(rule.pattern) > len(contains.pattern):
                contains = rule
    if contains is not None:
        return contains.type, contains.category, contains.subcategory or ""
    # Fuzzy: most pattern tokens present in text (branch numbers etc.
    # stripped), so "שופרסל דיל 123" learns from "שופרסל דיל".
    text_tokens = {t for t in text.split() if not t.isdigit()}
    best, best_score = None, 0.0
    for rule in rules:
        tokens = {t for t in rule.pattern.split() if not t.isdigit()}
        if len(tokens) < 2:
            continue  # single short token: exact/contains only
        score = len(tokens & text_tokens) / len(tokens)
        if score > best_score:
            best, best_score = rule, score
    if best is not None and best_score >= 0.6:
        return best.type, best.category, best.subcategory or ""
    return None


class CategoryRuleService:
    """Learning + lookup policy on top of a CategoryRuleRepository."""

    def __init__(self, rule_repo):
        self.rule_repo = rule_repo

    def learn(self, user_id: int, note, tx_type, category, subcategory):
        """Remember (or update) the rule for ``note``; None if not learnable."""
        pattern = pattern_from_note(note)
        if not pattern or tx_type not in VALID_TYPES or not (category or "").strip():
            return None
        return self.rule_repo.upsert(user_id, pattern, tx_type,
                                     category.strip(), (subcategory or "").strip())

    def learn_from_edit(self, user_id: int, before: dict, tx):
        """Learn from a PATCH only if the classification actually changed.

        ``before`` is the pre-edit {type, category, subcategory} snapshot and
        ``tx`` the updated transaction. Editing only the amount/note/date --
        or re-sending the same classification -- teaches nothing, so an
        untouched (possibly wrong) auto-category is never memorized.
        """
        after = {"type": tx.type, "category": tx.category,
                 "subcategory": tx.subcategory or ""}
        before = {**before, "subcategory": before.get("subcategory") or ""}
        if after == before:
            return None
        return self.learn(user_id, tx.note, tx.type, tx.category, tx.subcategory)

    def rules_for(self, user_id: int):
        return self.rule_repo.list_for_user(user_id)

    def learned(self, rules, description):
        """Learned classification only (None = no rule matched)."""
        return match_rules(rules, description)

    def categorize(self, rules, description, amount):
        """Learned rule first, generic keyword categorization as fallback.

        ``rules`` is the user's pre-loaded rule list (loaded once per import
        file, not once per row).
        """
        return match_rules(rules, description) or categorize(description, amount)
