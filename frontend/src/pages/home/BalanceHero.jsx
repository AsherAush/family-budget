import Icon from '../../components/icons/Icon.jsx'
import { fmt, monthLabel } from '../../utils/format.js'
import AnimatedNumber from './AnimatedNumber.jsx'
import { deltaHint, previousTotals } from './previousPeriod.js'
import { Hero, HeroAmount, HeroLabel, HeroMeta, HeroSub } from './BalanceHero.styles.js'

/**
 * Current situation at a glance: the month balance
 * (income - expense - saving), a plain-language status, the saving
 * rate, and the change vs the previous data month (from insights).
 * Information only — deliberately not a navigation door; the actions
 * below it are where the user acts.
 */
export default function BalanceHero({ summary, insights, month, hasTransactions }) {
  const balance = summary?.balance || 0
  const prev = previousTotals(insights)
  const delta = prev && deltaHint(balance, prev.balance, prev.label, true)
  const status = !hasTransactions
    ? 'עדיין אין תנועות ב' + monthLabel(month) + ' — הוספה מהירה או ייבוא דף בנק יתחילו את התמונה'
    : balance > 0 ? 'אתם בפלוס החודש, כל הכבוד'
    : balance < 0 ? 'החודש במינוס — שווה לבדוק את התקציבים וההוצאות הגדולות'
    : 'החודש מאוזן בדיוק'
  return (
    <Hero aria-label={'מאזן ' + monthLabel(month)}>
      <HeroLabel><Icon name="scale" size={18} /> מאזן {monthLabel(month)}</HeroLabel>
      <HeroAmount $neg={balance < 0}><AnimatedNumber value={balance} /></HeroAmount>
      <HeroSub>{status}</HeroSub>
      <HeroMeta>
        <span>הכנסות − הוצאות − חיסכון</span>
        <span aria-hidden="true">·</span>
        <span>אחוז חיסכון {summary?.saving_rate || 0}%</span>
        {delta
          ? <><span aria-hidden="true">·</span><span>{delta.text} ({fmt(prev.balance)})</span></>
          : hasTransactions && <><span aria-hidden="true">·</span><span>אין חודש קודם להשוואה</span></>}
      </HeroMeta>
    </Hero>
  )
}
