import { useMemo, useState } from 'react'
import Icon from '../components/icons/Icon.jsx'
import Panel from '../components/ui/Panel.jsx'
import { Input } from '../components/ui/fields.js'
import { Muted } from '../components/ui/text.js'
import { GuideList, GuideSearch, SectionBody } from './GuidePage.styles.js'

const SECTIONS = [
  ['התחלה מהירה', 'home', [
    'הכפתור "הוספת תנועה" בסרגל הצד (או ה־+ באמצע במובייל) מוסיף הכנסה, הוצאה או חיסכון מכל מקום.',
    'התאריך נפתח על החודש שאתה צופה בו. אפשר לשנות אותו ידנית.',
    'בורר החודש למעלה עובר בין חודשים. החצים במקלדת גם עובדים כשלא מקלידים.',
  ]],
  ['בית', 'home', [
    'תמונת המצב של החודש: הכנסות, הוצאות, חיסכון, יתרה, התראות תקציב והתקדמות יעדים.',
    'הוספה מהירה והעלאת קובץ בנק נמצאות כאן.',
  ]],
  ['חודשי', 'calendar', [
    'הטבלה לפי קטגוריות ותת־קטגוריות, כמו באקסל. לחיצה על שורה פותחת את התנועות שבה, הוספה ומחיקה של תנועה ספציפית.',
    'למטה רשימת כל התנועות: חיפוש, סינון, מיון, עריכה, שכפול ומחיקה עם אפשרות ביטול.',
    'אפשר להעלות דף חשבון בנק (CSV, אקסל או PDF) וחשבונית. המערכת מקטלגת לבד ומדלגת על כפילויות.',
    'אם תתקן קטגוריה של תנועה, המערכת תלמד ותקטלג כך גם בייבוא הבא.',
  ]],
  ['תובנות', 'sparkles', [
    'השוואה לחודש הקודם, מה השתנה הכי הרבה, ממוצע יומי, תחזית לסוף החודש, גרף מגמה של 6 חודשים והוצאות לפי יום בשבוע.',
  ]],
  ['שנתי', 'chart', [
    'כל חודשי השנה בטבלה וגרפים. "נטו אחרי חיסכון" הוא הכנסות פחות הוצאות פחות חיסכון, בעקביות בכל המקומות.',
    'לחיצה על חודש עוברת לעמוד החודשי של אותו חודש.',
  ]],
  ['קבועות', 'repeat', [
    'תבניות חוזרות כמו שכירות ומשכורת. "ייצור לחודש" יוצר מהן תנועות לחודש הנבחר, בלי כפילויות גם אם לוחצים שוב.',
  ]],
  ['תקציבים', 'target', [
    'גבול חודשי לכל קטגוריה, עם פס התקדמות והתראה כשמתקרבים או חורגים.',
  ]],
  ['יעדים', 'piggy', [
    'יעדי חיסכון עם סכום יעד, כמה כבר נחסך, והוספת כסף ליעד.',
  ]],
  ['מאזן', 'scale', [
    'נכסים מול התחייבויות, והשווי הנקי. מוסיפים פריטים כמו עו"ש, קרן השתלמות, משכנתא.',
  ]],
  ['גיבוי ושחזור', 'database', [
    'בהגדרות, "הנתונים שלי": הורדת גיבוי מלא של כל הנתונים לקובץ אחד.',
    'שחזור: מעלים את הקובץ ובוחרים "מיזוג" (מוסיף רק מה שחסר, מדלג על כפילויות) או "החלפה" (מוחק את הקיים ומשחזר מהקובץ).',
    'מומלץ להוריד גיבוי מדי פעם ולשמור אותו במקום בטוח.',
  ]],
  ['הגדרות וחשבון', 'settings', [
    'מראה בהיר, כהה או לפי המערכת. שינוי סיסמה, כללים נלמדים, ייצוא CSV ומחיקת נתונים.',
    'שכחת סיסמה? במסך הכניסה יש "שכחתי סיסמה", וקישור איפוס נשלח למייל.',
  ]],
]

/** In-app Hebrew user guide: searchable sections per page/feature. */
export default function GuidePage() {
  const [query, setQuery] = useState('')
  const visible = useMemo(() => {
    const q = query.trim()
    if (!q) return SECTIONS
    return SECTIONS.filter(([title, , lines]) =>
      title.includes(q) || lines.some(line => line.includes(q)))
  }, [query])

  return (
    <GuideList>
      <GuideSearch>
        <Input type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="חיפוש במדריך… למשל: גיבוי, תקציב, ייבוא"
          aria-label="חיפוש במדריך" />
      </GuideSearch>
      {visible.length === 0 && (
        <Panel title="לא נמצא" icon="info">
          <Muted as="p">אין במדריך משהו שמתאים ל"{query}". נסה מילה אחרת.</Muted>
        </Panel>
      )}
      {visible.map(([title, icon, lines]) => (
        <Panel key={title} title={title} icon={icon}>
          <SectionBody>
            {lines.map(line => <li key={line}>{line}</li>)}
          </SectionBody>
        </Panel>
      ))}
      <Muted as="p">
        <Icon name="heart" size={15} /> המדריך מתעדכן יחד עם המערכת.
      </Muted>
    </GuideList>
  )
}
