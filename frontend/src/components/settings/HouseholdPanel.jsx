import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ErrorState from '../ui/ErrorState.jsx'
import Panel from '../ui/Panel.jsx'
import Select from '../ui/Select.jsx'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import { Muted } from '../ui/text.js'
import {
  EmailInput, InviteForm, MemberItem, MemberList, MemberMeta,
  MemberName, RoleChip, WaitingBox,
} from './HouseholdPanel.styles.js'

const ROLE_LABEL = { owner: 'בעלים', editor: 'עריכה', viewer: 'צפייה בלבד' }
const ROLE_OPTIONS = [
  { value: 'editor', label: 'עריכה מלאה' },
  { value: 'viewer', label: 'צפייה בלבד' },
]

/**
 * Family household sharing (Settings): the owner invites by email
 * with a role; members see/edit the same data. An invite waiting
 * for me can be accepted/declined here. Accepting/leaving reloads
 * the app data, since the visible household changes.
 */
export default function HouseholdPanel({ householdService, onDataChanged, notify, onError }) {
  const [state, setState] = useState(null)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('editor')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()

  const reload = useCallback(async () => {
    setError('')
    try { setState(await householdService.get()) }
    catch (err) { setError(err.message || 'שגיאה בטעינת משק הבית') }
  }, [householdService])

  useEffect(() => { reload() }, [reload])

  const act = async (fn, doneText, reloadData = false) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try {
      const next = await fn()
      if (next && next.members) setState(next)
      else await reload()
      if (doneText) notify(doneText)
      if (reloadData && onDataChanged) onDataChanged()
    } catch (err) { onError(err.message) }
    finally { busyRef.current = false; setBusy(false) }
  }

  const invite = e => {
    e.preventDefault()
    const value = email.trim()
    if (!value || busyRef.current) return
    setEmail('')
    act(async () => {
      try {
        await householdService.invite(value, role)
      } catch (err) {
        setEmail(value)
        throw err
      }
    }, 'ההזמנה נשלחה. כשהמשתמש יירשם או יאשר אותה בהגדרות, הוא יצטרף למשק הבית.')
  }

  return (
    <Panel title="משק הבית המשפחתי" icon="home">
      <Muted as="p">
        משתפים את התקציב עם בן או בת הזוג: כל אחד נכנס עם החשבון שלו,
        וכולם רואים ועורכים את אותם נתונים.
      </Muted>
      {error && !state ? (
        <ErrorState title="לא הצלחנו לטעון את משק הבית"
          message={error} onRetry={reload} />
      ) : !state ? (
        <EmptyState compact icon="home" title="טוען…" />
      ) : (
        <>
          {state.waiting_invites.map(inv => (
            <WaitingBox key={inv.id}>
              <span>
                {inv.from_name || inv.from_email} הזמין אותך למשק הבית שלו
                בהרשאת {ROLE_LABEL[inv.role]}.
              </span>
              <Button type="button" $variant="primary" $size="sm" disabled={busy}
                onClick={() => act(
                  () => householdService.acceptInvite(inv.id),
                  'הצטרפת למשק הבית, עכשיו אתם רואים את אותם נתונים', true)}>
                <Icon name="check" size={16} /> הצטרפות
              </Button>
              <Button type="button" $variant="ghost" $size="sm" disabled={busy}
                onClick={() => act(
                  () => householdService.declineInvite(inv.id), 'ההזמנה נדחתה')}>
                <Icon name="x" size={16} /> דחייה
              </Button>
            </WaitingBox>
          ))}
          <MemberList>
            {state.members.map(member => (
              <MemberItem key={member.user_id}>
                <MemberName>
                  {member.name || <bdi dir="ltr">{member.email}</bdi>}
                  {member.is_me ? ' (אני)' : ''}
                </MemberName>
                <MemberMeta>
                  <RoleChip>{ROLE_LABEL[member.role] || member.role}</RoleChip>
                  {member.name && <bdi dir="ltr">{member.email}</bdi>}
                </MemberMeta>
                {state.is_owner && !member.is_me && (
                  <>
                    <Select ariaLabel={'הרשאה של ' + member.email}
                      value={member.role} options={ROLE_OPTIONS}
                      disabled={busy}
                      onChange={next => act(
                        () => householdService.setRole(member.user_id, next),
                        'ההרשאה עודכנה')} />
                    <Button type="button" $variant="ghost" $size="sm" disabled={busy}
                      onClick={async () => {
                        if (!(await confirm({
                          title: 'הסרת חבר',
                          message: `להסיר את ${member.name || member.email} ממשק הבית? הוא יחזור לנתונים הפרטיים שלו ולא יראה יותר את הנתונים המשותפים.`,
                          confirmLabel: 'הסר', danger: true,
                        }))) return
                        act(() => householdService.removeMember(member.user_id),
                          'החבר הוסר ממשק הבית')
                      }}>
                      <Icon name="trash" size={16} /> הסרה
                    </Button>
                  </>
                )}
              </MemberItem>
            ))}
            {state.invites.map(inv => (
              <MemberItem key={'invite-' + inv.id}>
                <MemberName><bdi dir="ltr">{inv.email}</bdi></MemberName>
                <MemberMeta>
                  <RoleChip>הוזמן · {ROLE_LABEL[inv.role]}</RoleChip>
                  <span>ממתין להרשמה או לאישור</span>
                </MemberMeta>
                <Button type="button" $variant="ghost" $size="sm" disabled={busy}
                  onClick={() => act(
                    () => householdService.revokeInvite(inv.id), 'ההזמנה בוטלה')}>
                  <Icon name="x" size={16} /> ביטול הזמנה
                </Button>
              </MemberItem>
            ))}
          </MemberList>
          {state.is_owner ? (
            <InviteForm onSubmit={invite}>
              <EmailInput type="email" dir="ltr" placeholder="האימייל של בן/בת הזוג"
                aria-label="אימייל להזמנה" value={email} disabled={busy}
                onChange={e => setEmail(e.target.value)} required />
              <Select ariaLabel="הרשאה" value={role} options={ROLE_OPTIONS}
                disabled={busy} onChange={setRole} />
              <Button type="submit" $variant="primary" disabled={busy || !email.trim()}>
                <Icon name="plus" size={16} /> {busy ? 'שולח…' : 'הזמנה'}
              </Button>
            </InviteForm>
          ) : (
            <Button type="button" $variant="ghost" disabled={busy}
              onClick={async () => {
                if (!(await confirm({
                  title: 'עזיבת משק הבית',
                  message: 'לעזוב את משק הבית המשותף? תחזור לנתונים הפרטיים שלך ולא תראה יותר את הנתונים המשותפים.',
                  confirmLabel: 'עזוב', danger: true,
                }))) return
                act(() => householdService.leave(), 'עזבת את משק הבית', true)
              }}>
              עזיבת משק הבית
            </Button>
          )}
        </>
      )}
      {confirmDialog}
    </Panel>
  )
}
