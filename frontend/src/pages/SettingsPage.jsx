import DangerZone from '../components/DangerZone.jsx'
import ChangePasswordCard from '../components/auth/ChangePasswordCard.jsx'
import { THEMES } from '../hooks/useTheme.js'
import { themes } from '../theme/themes.js'
import Icon from '../components/icons/Icon.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Muted } from '../components/ui/text.js'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import {
  SettingsStack, Panel, AboutPanel, ThemeGrid, ThemeCard, ThemeSwatch,
  ShortcutList, Kbd,
} from './SettingsPage.styles.js'

// Swatches derive from the theme tokens themselves (no copied hexes
// to drift); `system` shows both panels split.
const SWATCHES = {
  light: themes.light.panel,
  dark: themes.dark.panel,
  system: `linear-gradient(135deg, ${themes.light.panel} 50%, ${themes.dark.panel} 50%)`,
}

/** Settings page: theme, export, data danger zone, about, shortcuts. */
export default function SettingsPage({ theme, onThemeChange, onExport, onDeleteImported, onDeleteAll, onChangePassword, onError, notify }) {
  const { busy: exporting, run, isBusy } = useAsyncAction()
  const exportCsv = async () => {
    if (isBusy()) return
    try {
      await run(async () => { await onExport(); notify('הקובץ ירד') })
    } catch (e) { onError(e.message) }
  }

  return (
    <SettingsStack>
      <Panel>
        <h2><Icon name="palette" /> עיצוב</h2>
        <ThemeGrid>
          {THEMES.map(([key, label, icon]) => (
            <ThemeCard
              key={key}
              $active={theme === key}
              onClick={() => onThemeChange(key)}
              aria-pressed={theme === key}
            >
              <ThemeSwatch $color={SWATCHES[key]} />
              <Icon name={icon} />
              <span>{label}</span>
              {theme === key && <strong><Icon name="check" size={16} /> פעיל</strong>}
            </ThemeCard>
          ))}
        </ThemeGrid>
      </Panel>

      <Panel>
        <h2><Icon name="database" /> הנתונים שלי</h2>
        <Muted as="p">
          הנתונים נשמרים במסד PostgreSQL. במצב ענן הם ב־Supabase וזמינים מכל מחשב;
          במצב מקומי הם ב־Docker על המחשב הזה. בכל מקרה, גיבוי CSV מדי פעם לא מזיק.
        </Muted>
        <Button $variant="primary" $loading={exporting} disabled={exporting} onClick={exportCsv}>
          {exporting ? 'מייצא…' : <><Icon name="download" size={16} /> ייצוא כל התנועות ל־CSV</>}
        </Button>
      </Panel>

      <Panel>
        <h2><Icon name="keyboard" /> קיצורי מקלדת</h2>
        <ShortcutList>
          <li><Kbd>/</Kbd> קפיצה לחיפוש תנועות (בעמוד החודשי)</li>
          <li><Kbd>Esc</Kbd> סגירת חלון עריכה</li>
          <li><Kbd><Icon name="chevron-right" size={14} /></Kbd> חודש/שנה קודמת · <Kbd><Icon name="chevron-left" size={14} /></Kbd> חודש/שנה הבאה (בעמודים עם בורר תקופה, כשלא מקלידים)</li>
        </ShortcutList>
      </Panel>

      <ChangePasswordCard onChangePassword={onChangePassword} notify={notify} />

      <DangerZone onDeleteImported={onDeleteImported} onDeleteAll={onDeleteAll} onError={onError} notify={notify} />

      <AboutPanel>
        <h2><Icon name="home" /> על המערכת</h2>
        <Muted as="p">
          תקציב משפחתי חכם: קטגוריות כמו באקסל, ייבוא בנק וחשבוניות עם קיטלוג אוטומטי,
          תובנות, תקציבים ותנועות קבועות.
        </Muted>
        <p>נבנה באהבה למשפחה <Icon name="heart" size={16} /> · פיתוח ועיצוב: Muse</p>
      </AboutPanel>
    </SettingsStack>
  )
}
