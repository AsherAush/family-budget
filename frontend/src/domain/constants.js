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
  income: { label: 'הכנסות', icon: 'wallet' },
  expense: { label: 'הוצאות', icon: 'shopping-cart' },
  saving: { label: 'חיסכון והשקעות', icon: 'trending-up' },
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

/** App pages: [key, iconKey, label]. Hash deep-link is #<key>. */
export const PAGES = [
  ['home', 'home', 'בית'],
  ['monthly', 'calendar', 'חודשי'],
  ['insights', 'sparkles', 'תובנות'],
  ['planning', 'repeat', 'קבועות ותקציבים'],
  ['annual', 'chart', 'שנתי'],
  ['balance', 'scale', 'מאזן'],
  ['settings', 'settings', 'הגדרות'],
]
export const PAGE_KEYS = PAGES.map(([key]) => key)
/** Pages where the month picker is relevant. */
export const MONTH_PAGES = new Set(['home', 'monthly', 'insights', 'planning'])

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
