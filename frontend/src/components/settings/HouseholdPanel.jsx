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
  MemberName, NameForm, NameInput, RoleChip, WaitingBox,
} from './HouseholdPanel.styles.js'

const ROLE_LABEL = { owner: 'בעלים', editor: 'עריכה', viewer: 'צפייה בלבד' }
const ROLE_OPTIONS = [
  { value: 'editor', label: 'עריכה מלאה' },
  { value: 'viewer', label: 'צפייה בלבד' },
]

/**
 * Household sharing (Settings), scoped to the ACTIVE workspace:
 * the owner renames it and invites by email with a role; members
 * see/edit that workspace's data. Switching between "שלי" and the
 * shared household happens in the sidebar switcher (top bar on
 * mobile/tablet) — each workspace has fully separate data.
 * Accepting an invite switches to the joined household; leaving
 * switches to the server default. Both refresh the households list
 * first, and the switch itself reloads all app data, so no manual
 * data reload is needed (and none must run against the old header).
 */
export default function HouseholdPanel({
  householdService, households, activeHouseholdId, activeHousehold,
  onSelectHousehold, refreshHouseholds, onDataChanged, notify, onError,
}) {
  const [state, setState] = useState(null)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('editor')
  const [nameValue, setNameValue] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()

  const reload = useCallback(async () => {
    setError('')
    try { setState(await householdService.get()) }
    catch (err) { setError(err.message || 'שגיאה בטעינת משק הבית') }
  }, [householdService])

  // householdService identity changes with the active workspace:
  // clear the previous workspace's members before refetching, so
  // they never render under the new workspace's title.
  useEffect(() => {
    setState(null)
    reload()
  }, [reload])

  const activeName = state?.name || activeHousehold?.name || ''

  // Keep the rename field in sync with the active workspace's name.
  useEffect(() => { setNameValue(activeName) }, [activeName])

  const act = async (fn, doneText) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try {
      const next = await fn()
      if (next && next.members) setState(next)
      else await reload()
      if (doneText) notify(doneText)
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

  const rename = e => {
    e.preventDefault()
    const value = nameValue.trim()
    if (!value || value === activeName || busyRef.current) return
    act(async () => {
      const next = await householdService.rename(value)
      await refreshHouseholds?.()
      return next
    }, 'שם משק הבית עודכן')
  }

  const acceptInvite = inv => {
    const previousIds = new Set((households || []).map(h => String(h.id)))
    act(async () => {
      // The accept response state is scoped to the joined household,
      // so its active_household_id names the workspace to switch to.
      const next = await householdService.acceptInvite(inv.id)
      const refreshed = await refreshHouseholds?.()
      let joinedId = inv.household_id ?? next?.active_household_id ?? null
      if (joinedId == null && refreshed?.households) {
        const fresh = refreshed.households
          .filter(h => !previousIds.has(String(h.id)))
        joinedId = (fresh.find(h => !h.is_own) || fresh[0])?.id ?? null
      }
      if (joinedId != null
          && String(joinedId) !== String(activeHouseholdId)) {
        onSelectHousehold?.(joinedId)
      } else if (joinedId == null) {
        // Could not identify the joined workspace; stay and resync.
        onDataChanged?.()
      }
      return next
    }, 'הצטרפת למשק הבית המשותף. אפשר לעבור בינו לבין "שלי" מהבורר בסרגל הצד.')
  }

  const leave = async () => {
    if (!(await confirm({
      title: 'עזיבת משק הבית',
      message: 'לעזוב את משק הבית המשותף? הנתונים הפרטיים שלך ב"שלי" נשמרים, ולא תראה יותר את הנתונים המשותפים.',
      confirmLabel: 'עזוב', danger: true,
    }))) return
    act(async () => {
      // The leave response state is scoped to the server default
      // (another shared household if invited, else "שלי").
      const next = await householdService.leave()
      const refreshed = await refreshHouseholds?.()
      const targetId = refreshed?.active_household_id
        ?? next?.active_household_id
        ?? households?.find(h => h.is_own)?.id
        ?? null
      if (targetId != null
          && String(targetId) !== String(activeHouseholdId)) {
        onSelectHousehold?.(targetId)
      } else if (targetId == null) {
        onDataChanged?.()
      }
      return next
    }, 'עזבת את משק הבית המשותף')
  }

  const removeMember = async member => {
    if (!(await confirm({
      title: 'הסרת חבר',
      message: `להסיר את ${member.name || member.email} ממשק הבית? הוא יחזור לנתונים הפרטיים שלו ולא יראה יותר את הנתונים המשותפים.`,
      confirmLabel: 'הסר', danger: true,
    }))) return
    act(async () => {
      const next = await householdService.removeMember(member.user_id)
      await refreshHouseholds?.()
      return next
    }, 'החבר הוסר ממשק הבית')
  }

  return (
    <Panel
      title={activeName ? `משק הבית · ${activeName}` : 'משק הבית המשפחתי'}
      icon="home"
    >
      <Muted as="p">
        כאן מנהלים את משק הבית הפעיל{activeName ? ` (${activeName})` : ''}.
        מעבר בין "שלי" לבין המשותף נעשה מהבורר בסרגל הצד
        (במובייל ובטאבלט — בסרגל העליון), ולכל משק בית נתונים נפרדים לגמרי.
        במשותף כל אחד נכנס עם החשבון שלו, וכולם רואים את אותם נתונים.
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
                {inv.from_name || inv.from_email} הזמין אותך
                {inv.household_name
                  ? ` למשק הבית "${inv.household_name}"`
                  : ' למשק הבית שלו'}
                {' '}בהרשאת {ROLE_LABEL[inv.role]}.
                אחרי ההצטרפות תוכל לעבור בינו לבין "שלי" בכל זמן.
              </span>
              <Button type="button" $variant="primary" $size="sm" disabled={busy}
                onClick={() => acceptInvite(inv)}>
                <Icon name="check" size={16} /> הצטרפות
              </Button>
              <Button type="button" $variant="ghost" $size="sm" disabled={busy}
                onClick={() => act(
                  () => householdService.declineInvite(inv.id), 'ההזמנה נדחתה')}>
                <Icon name="x" size={16} /> דחייה
              </Button>
            </WaitingBox>
          ))}
          {state.is_owner && (
            <NameForm onSubmit={rename}>
              <NameInput
                placeholder="שם משק הבית"
                aria-label="שם משק הבית"
                value={nameValue}
                maxLength={60}
                disabled={busy}
                onChange={e => setNameValue(e.target.value)}
              />
              <Button
                type="submit" $variant="ghost" disabled={busy
                  || !nameValue.trim() || nameValue.trim() === activeName}
              >
                <Icon name="edit" size={16} /> {busy ? 'שומר…' : 'שינוי שם'}
              </Button>
            </NameForm>
          )}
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
                      onChange={next => act(async () => {
                        const updated = await householdService
                          .setRole(member.user_id, next)
                        await refreshHouseholds?.()
                        return updated
                      }, 'ההרשאה עודכנה')} />
                    <Button type="button" $variant="ghost" $size="sm" disabled={busy}
                      onClick={() => removeMember(member)}>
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
            <Button type="button" $variant="ghost" disabled={busy} onClick={leave}>
              עזיבת משק הבית
            </Button>
          )}
        </>
      )}
      {confirmDialog}
    </Panel>
  )
}
