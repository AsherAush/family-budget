import { THEMES } from '../../hooks/useTheme.js'
import { themes } from '../../theme/themes.js'
import ChangePasswordCard from '../auth/ChangePasswordCard.jsx'
import DangerZone from '../DangerZone.jsx'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import Panel from '../ui/Panel.jsx'
import { Muted } from '../ui/text.js'
import BackupPanel from './BackupPanel.jsx'
import CategoryRulesPanel from './CategoryRulesPanel.jsx'
import {
  AccountRow, Credit, Divider, Kbd, Preview, PreviewBar, PreviewLine,
  ShortcutList, ThemeCard, ThemeGrid,
} from './SettingsSections.styles.js'

/** Account section: identity, logout, change password. */
export function AccountSection({ email, displayName, onLogout, onChangePassword, notify }) {
  return (
    <Panel title="חשבון" icon="wallet">
      <AccountRow>
        <div>
          <strong>{displayName || 'החשבון שלי'}</strong>
          <Muted as="p">
            {email
              ? <>מחובר כ־<bdi dir="ltr">{email}</bdi>. הנתונים במערכת שייכים לחשבון הזה.</>
              : 'הנתונים במערכת שייכים לחשבון הזה.'}
          </Muted>
        </div>
        <Button type="button" onClick={onLogout}>
          <Icon name="log-out" size={16} /> יציאה מהחשבון
        </Button>
      </AccountRow>
      <Divider />
      <ChangePasswordCard embedded onChangePassword={onChangePassword} notify={notify} />
    </Panel>
  )
}

/**
 * Miniature real preview of a theme, built from that theme's own
 * tokens (bg / panel / text / accent), not a flat swatch. The
 * system option shows light and dark halves.
 */
function ThemePreview({ preference }) {
  if (preference === 'system') {
    return (
      <Preview aria-hidden="true">
        <PreviewBar $colors={themes.light} />
        <PreviewBar $colors={themes.dark} />
      </Preview>
    )
  }
  const colors = themes[preference]
  return (
    <Preview $colors={colors} aria-hidden="true">
      <PreviewLine $colors={colors} $strong />
      <PreviewLine $colors={colors} />
      <PreviewLine $colors={colors} $accent />
    </Preview>
  )
}

/** Appearance: Light / Dark / System only, with real previews. */
export function AppearanceSection({ theme, onThemeChange }) {
  return (
    <Panel title="מראה" icon="palette">
      <Muted as="p">
        בהיר, כהה, או לפי הגדרת המערכת של המכשיר. הבחירה נשמרת במכשיר הזה.
      </Muted>
      <ThemeGrid role="group" aria-label="בחירת מראה">
        {THEMES.map(([key, label, icon]) => (
          <ThemeCard
            key={key}
            type="button"
            $active={theme === key}
            onClick={() => onThemeChange(key)}
            aria-pressed={theme === key}
          >
            <ThemePreview preference={key} />
            <span><Icon name={icon} size={16} /> {label}</span>
            {theme === key && (
              <strong><Icon name="check" size={16} /> פעיל</strong>
            )}
          </ThemeCard>
        ))}
      </ThemeGrid>
    </Panel>
  )
}

/** Data: CSV export (labeled scope), learned rules, danger zone. */
export function DataSection({
  exporting, onExportCsv, categoryRuleService, backupService, importService, onRestored,
  onDeleteImported, onDeleteAll, onError, notify,
}) {
  return (
    <Panel title="הנתונים שלי" icon="database">
      <div>
        <h3>ייצוא לגיבוי</h3>
        <Muted as="p">
          הקובץ כולל את כל התנועות מכל החודשים (הכנסות, הוצאות וחיסכון),
          ונפתח באקסל. תקציבים, תבניות קבועות, יעדים ומאזן לא נכללים בייצוא.
        </Muted>
        <Button type="button" $variant="primary" $loading={exporting}
          disabled={exporting} onClick={onExportCsv}>
          {exporting ? 'מייצא…' : <><Icon name="download" size={16} /> ייצוא כל התנועות ל־CSV</>}
        </Button>
      </div>
      <Divider />
      <BackupPanel backupService={backupService} importService={importService} notify={notify}
        onError={onError} onRestored={onRestored} />
      <Divider />
      <CategoryRulesPanel categoryRuleService={categoryRuleService}
        notify={notify} onError={onError} />
      <Divider />
      <DangerZone onDeleteImported={onDeleteImported}
        onDeleteAll={onDeleteAll} onError={onError} notify={notify} />
    </Panel>
  )
}

/** About: what the app is, accurate shortcuts, credit (moved here
    from the old page footer). */
export function AboutSection({ onStartTour }) {
  return (
    <Panel title="אודות" icon="home">
      <Muted as="p">
        תקציב משפחתי חכם: קטגוריות כמו באקסל, ייבוא בנק וחשבוניות עם
        קיטלוג אוטומטי, תובנות, תקציבים, תנועות קבועות ויעדי חיסכון.
      </Muted>
      <div>
        <Button type="button" $variant="soft" onClick={onStartTour}>
          <Icon name="sparkles" size={16} /> הפעלת סיור מודרך
        </Button>
      </div>
      <div>
        <h3><Icon name="keyboard" size={18} /> קיצורי מקלדת</h3>
        <ShortcutList>
          <li><Kbd>/</Kbd> קפיצה לחיפוש תנועות (בעמוד החודשי)</li>
          <li><Kbd>Esc</Kbd> סגירת חלון דיאלוג או ביטול עריכה</li>
          <li>
            <Kbd><Icon name="chevron-right" size={14} /></Kbd> תקופה קודמת ·
            <Kbd><Icon name="chevron-left" size={14} /></Kbd> תקופה הבאה
            (בעמודים עם בורר תקופה, כשלא מקלידים)
          </li>
        </ShortcutList>
      </div>
      <Credit>
        נבנה באהבה למשפחה <Icon name="heart" size={16} /> · פיתוח ועיצוב: Muse
      </Credit>
    </Panel>
  )
}
