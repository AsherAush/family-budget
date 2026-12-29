/**
 * Guided-tour steps (Hebrew). Each step optionally navigates to a
 * page first, then spotlights the first visible element matching
 * `target` (a CSS selector; comma lists cover desktop/mobile
 * variants of the same control). Steps whose target never appears
 * (e.g. the household switcher with a single household) are skipped
 * gracefully by GuidedTour. No target = centered welcome card.
 */
export const TOUR_STEPS = [
  {
    page: 'home',
    title: 'ברוכים הבאים לתקציב שלנו',
    body: 'סיור קצר של דקה: נעבור יחד על כל חלקי המערכת ונראה מה אפשר לעשות בכל מקום. אפשר לדלג בכל רגע, ולהפעיל שוב מהמדריך או מההגדרות.',
  },
  {
    page: 'home',
    target: '[data-tour="nav"]',
    title: 'ניווט',
    body: 'מכאן עוברים בין כל העמודים: בית וחודשי, תובנות ושנתי, תכנון (קבועות, תקציבים, יעדים), מאזן, מדריך והגדרות. במובייל הניווט למטה, והשאר תחת "עוד".',
  },
  {
    page: 'home',
    target: '[data-tour="add"]',
    title: 'הוספת תנועה',
    body: 'הכפתור הזה מוסיף הכנסה, הוצאה או חיסכון מכל מקום במערכת. התאריך נפתח על החודש שאתם צופים בו, ואפשר לשנות אותו.',
  },
  {
    page: 'home',
    target: '[data-tour="period"]',
    title: 'בורר התקופה',
    body: 'עוברים כאן בין חודשים (ובשנתי — בין שנים). כל הנתונים בעמוד מתחלפים יחד עם התקופה, וגם ההוספות מתוארכות אליה.',
  },
  {
    page: 'home',
    target: '[data-tour="household"]',
    optional: true,
    title: 'משק בית פעיל',
    body: 'אם יש לכם גם תקציב משותף וגם פרטי ("שלי"), עוברים ביניהם כאן. הנתונים של כל משק בית נפרדים לגמרי.',
  },
  {
    page: 'home',
    target: '[data-tour="home-kpis"]',
    title: 'בית — תמונת המצב',
    body: 'כמה נכנס, כמה יצא וכמה נחסך החודש, בהשוואה לחודש הקודם. בבית תמצאו גם התראות תקציב, הוספה מהירה, העלאת קובץ בנק ותנועות אחרונות.',
  },
  {
    page: 'monthly',
    target: '[data-tour="monthly-grid"]',
    title: 'חודשי — הטבלה המרכזית',
    body: 'הכנסות והוצאות לפי קטגוריות ותת־קטגוריות, כמו באקסל. לחיצה על שורה פותחת את התנועות שבה: הוספה, עריכה ומחיקה של תנועה ספציפית. למטה אפשר להעלות דף חשבון בנק או חשבונית, והמערכת מקטלגת לבד.',
  },
  {
    page: 'insights',
    target: '[data-tour="page-insights"]',
    title: 'תובנות',
    body: 'מה השתנה מהחודש הקודם, מה זז הכי הרבה, ממוצע יומי, תחזית לסוף החודש, מגמה של 6 חודשים והוצאות לפי יום בשבוע.',
  },
  {
    page: 'annual',
    target: '[data-tour="page-annual"]',
    title: 'שנתי',
    body: 'כל חודשי השנה בטבלה ובגרפים: הכנסות, הוצאות, חיסכון ונטו אחרי חיסכון. לחיצה על חודש עוברת לעמוד החודשי שלו.',
  },
  {
    page: 'recurring',
    target: '[data-tour="page-recurring"]',
    title: 'תכנון — קבועות',
    body: 'תבניות חוזרות כמו משכורת ושכירות. "ייצור לחודש" יוצר מהן תנועות לחודש הנבחר, בלי כפילויות גם אם לוחצים שוב.',
  },
  {
    page: 'budgets',
    target: '[data-tour="page-budgets"]',
    title: 'תכנון — תקציבים',
    body: 'גבול חודשי לכל קטגוריה, עם פס התקדמות והתראה כשמתקרבים לגבול או חורגים ממנו.',
  },
  {
    page: 'goals',
    target: '[data-tour="page-goals"]',
    title: 'תכנון — יעדים',
    body: 'יעדי חיסכון: סכום יעד, כמה כבר נחסך, והוספת כסף ליעד עד שמגיעים למטרה.',
  },
  {
    page: 'balance',
    target: '[data-tour="page-balance"]',
    title: 'מאזן',
    body: 'השווי הנקי שלכם: נכסים (עו"ש, קרנות, השקעות) מול התחייבויות (משכנתא, הלוואות).',
  },
  {
    page: 'settings',
    target: '[data-tour="page-settings"]',
    title: 'הגדרות',
    body: 'מראה בהיר או כהה, שיתוף משפחתי והזמנת בן או בת הזוג, גיבוי מלא ושחזור, ייצוא, כללים נלמדים ושינוי סיסמה.',
  },
  {
    page: 'guide',
    target: '[data-tour="page-guide"]',
    title: 'מדריך',
    body: 'הסבר כתוב ומחופש על כל עמוד ופיצ׳ר, וגם כפתור להפעיל את הסיור הזה שוב בכל זמן. זהו — אפשר להתחיל!',
  },
]
