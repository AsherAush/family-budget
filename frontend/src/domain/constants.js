export const FALLBACK_STRUCTURE = {
  income: {
    'משכורת': ['משכורת 1', 'משכורת 2', 'בונוס'],
    'הכנסות נוספות': ['הכנסה צדדית', 'קצבת ילדים', 'עזרה ממשפחה', 'הכנסות מנכסים', 'אחר'],
  },
  expense: {
    'דיור': ['שכירות / משכנתא', 'ארנונה', 'חשמל', 'מים', 'גז', 'ועד בית', 'תחזוקת בית'],
    'תקשורת': ['סלולר', 'אינטרנט', 'טלוויזיה / מנויים'],
    'ביטוח ובריאות': ['קופת חולים', 'ביטוח בריאות', 'ביטוח חיים', 'תרופות', 'רופא שיניים', 'טיפולים'],
    'רכב ותחבורה': ['דלק', 'מוסך ותיקונים', 'ביטוחי רכב', 'טסט ורישוי', 'חניה וכבישי אגרה', 'תחבורה ציבורית', 'מוניות'],
    'חינוך וילדים': ['גן / בית ספר', 'חוגים', 'ציוד לימודים', 'בייביסיטר', 'משחקים וצעצועים'],
    'לבוש וטיפוח': ['ביגוד', 'הנעלה', 'מספרה וקוסמטיקה'],
    'סופר, מזון ופארם': ['סופרמרקט', 'ירקות ופירות', 'בשר ודגים', 'מאפייה', 'פארם וטואלטיקה', 'מוצרי ניקיון'],
    'פנאי ובילויים': ['מסעדות ואוכל בחוץ', 'טיולים ונופש', 'אירועים ושמחות', 'מתנות', 'ספרים ומשחקים'],
    'מימון ובנקים': ['עמלות בנק', 'ריבית והלוואות', 'כרטיסי אשראי'],
    'תרומות': ['צדקה', 'מעשרות', 'תרומות אחרות'],
    'אחרות / חריגות': ['אחר', 'חריג'],
  },
  saving: {
    'חיסכון והשקעות': ['חשבון מסחר', 'קופת גמל להשקעה', 'קרן השתלמות', 'פוליסת חיסכון', 'קרן כספית', 'חיסכון לילדים', 'השקעה אחרת'],
  },
}

/** Label/icon only — type colors are semantic theme tokens
    (theme.income/expense/saving via getTypeColor in theme/tokens.js),
    so they stay correct in dark. */
export const TYPE_META = {
  income: { label: 'הכנסות', singular: 'הכנסה', icon: 'wallet' },
  expense: { label: 'הוצאות', singular: 'הוצאה', icon: 'shopping-cart' },
  saving: { label: 'חיסכון והשקעות', singular: 'חיסכון', icon: 'trending-up' },
}
export const TRANSACTION_TYPES = ['income', 'expense', 'saving']

/** Category -> icon key (see components/icons/Icon.jsx). */
export const CAT_ICONS = {
  'משכורת': 'briefcase', 'הכנסות נוספות': 'plus', 'דיור': 'home', 'תקשורת': 'smartphone',
  'ביטוח ובריאות': 'heart-pulse', 'רכב ותחבורה': 'car', 'חינוך וילדים': 'graduation-cap',
  'לבוש וטיפוח': 'shirt', 'סופר, מזון ופארם': 'shopping-cart', 'פנאי ובילויים': 'sparkles',
  'מימון ובנקים': 'landmark', 'תרומות': 'hand-heart', 'אחרות / חריגות': 'package',
  'חיסכון והשקעות': 'trending-up', 'הכנסות': 'wallet', 'השקעות וחסכונות': 'trending-up',
}

/** Category colors: fixed category -> color per theme, see
    getCategoryColor in theme/tokens.js (no index/ranking palette). */

/** App pages: [key, iconKey, label]. Hash deep-link is #<key>[/period]
    (see hooks/usePageNavigation.js). Planning is three destinations:
    recurring / budgets / goals. */
export const PAGES = [
  ['home', 'home', 'בית'],
  ['monthly', 'calendar', 'חודשי'],
  ['insights', 'sparkles', 'תובנות'],
  ['annual', 'chart', 'שנתי'],
  ['recurring', 'repeat', 'קבועות'],
  ['budgets', 'target', 'תקציבים'],
  ['goals', 'piggy', 'יעדים'],
  ['balance', 'scale', 'מאזן'],
  ['settings', 'settings', 'הגדרות'],
  ['guide', 'info', 'מדריך'],
]
export const PAGE_KEYS = PAGES.map(([key]) => key)
export const PAGE_META = Object.fromEntries(
  PAGES.map(([key, icon, label]) => [key, { icon, label }]))
/** Sidebar groups (audit D): mental model, not seven equal items. */
export const NAV_GROUPS = [
  { label: 'ראשי', keys: ['home', 'monthly'] },
  { label: 'ניתוח', keys: ['insights', 'annual'] },
  { label: 'תכנון', keys: ['recurring', 'budgets', 'goals'] },
  { label: 'הון', keys: ['balance'] },
]
/** Mobile bottom bar shows home/monthly/add/insights; the rest live
    under "עוד" (More), in this order. */
export const MOBILE_MORE_KEYS =
  ['annual', 'recurring', 'budgets', 'goals', 'balance', 'guide', 'settings']
/** Pages where the month period picker is relevant. Annual uses the
    year mode; goals/balance/settings have no period. */
export const MONTH_PAGES =
  new Set(['home', 'monthly', 'insights', 'recurring', 'budgets'])
/** Old hashes keep working: #planning was split in Phase C. */
export const LEGACY_PAGE_ALIASES = { planning: 'recurring' }

export const BALANCE_SECTIONS = [
  {
    kind: 'asset', title: 'נכסים',
    suggestions: ['סכום בעו"ש', 'קרן חירום', 'בית מגורים', 'רכב', 'קרן השתלמות', 'קרן פנסיה', 'קופת גמל להשקעה', 'תיק השקעות'],
  },
  {
    kind: 'liability', title: 'התחייבויות',
    suggestions: ['משכנתא', 'הלוואה רכב', 'חוב לחברת אשראי', 'הלוואה מהבנק', 'חוב למשפחה'],
  },
]

/** Stable DOM id for a category card, shared by the grid and side nav. */
export const categorySectionId = (type, category) =>
  'cat-' + type + '-' + category.replace(/[^\p{L}\p{N}]+/gu, '-')
