import { useState } from 'react'
import DangerZone from '../components/DangerZone.jsx'
import { THEMES } from '../hooks/useTheme.js'
import Icon from '../components/icons/Icon.jsx'

/** Settings page: theme, export, data danger zone, about, shortcuts. */
export default function SettingsPage({ theme, onThemeChange, onExport, onDeleteImported, onDeleteAll, onError, notify }) {
  const [exporting, setExporting] = useState(false)
  const exportCsv = async () => {
    setExporting(true)
    try {
      await onExport()
      notify('הקובץ ירד')
    } catch (e) { onError(e.message) } finally { setExporting(false) }
  }

  return (
    <div className="page-stack settings-page">
      <section className="panel reveal">
        <h2><Icon name="palette" /> עיצוב</h2>
        <div className="theme-grid">
          {THEMES.map(([key, label, icon]) => (
            <button
              key={key}
              className={'theme-card theme-' + key + (theme === key ? ' active' : '')}
              onClick={() => onThemeChange(key)}
              aria-pressed={theme === key}
            >
              <span className="theme-swatch" />
              <Icon name={icon} />
              <span>{label}</span>
              {theme === key && <strong><Icon name="check" size={16} /> פעיל</strong>}
            </button>
          ))}
        </div>
      </section>

      <section className="panel reveal">
        <h2><Icon name="database" /> הנתונים שלי</h2>
        <p className="muted">
          הנתונים נשמרים במסד PostgreSQL. במצב ענן הם ב־Supabase וזמינים מכל מחשב;
          במצב מקומי הם ב־Docker על המחשב הזה. בכל מקרה, גיבוי CSV מדי פעם לא מזיק.
        </p>
        <button className="primary" disabled={exporting} onClick={exportCsv}>
          {exporting ? 'מייצא…' : <><Icon name="download" size={16} /> ייצוא כל התנועות ל־CSV</>}
        </button>
      </section>

      <section className="panel reveal">
        <h2><Icon name="keyboard" /> קיצורי מקלדת</h2>
        <ul className="shortcut-list">
          <li><kbd>/</kbd> קפיצה לחיפוש תנועות (בעמוד החודשי)</li>
          <li><kbd>Esc</kbd> סגירת חלון עריכה</li>
          <li><kbd><Icon name="chevron-left" size={14} /></kbd> <kbd><Icon name="chevron-right" size={14} /></kbd> מעבר בין חודשים בכותרת</li>
        </ul>
      </section>

      <DangerZone onDeleteImported={onDeleteImported} onDeleteAll={onDeleteAll} onError={onError} notify={notify} />

      <section className="panel reveal about-panel">
        <h2><Icon name="home" /> על המערכת</h2>
        <p className="muted">
          תקציב משפחתי חכם: קטגוריות כמו באקסל, ייבוא בנק וחשבוניות עם קיטלוג אוטומטי,
          תובנות, תקציבים ותנועות קבועות.
        </p>
        <p>נבנה באהבה למשפחה <Icon name="heart" size={16} /> · פיתוח ועיצוב: Muse</p>
      </section>
    </div>
  )
}
