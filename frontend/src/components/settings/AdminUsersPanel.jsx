import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ErrorState from '../ui/ErrorState.jsx'
import Panel from '../ui/Panel.jsx'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import { Muted } from '../ui/text.js'
import {
  StatusChip, UserEmail, UserItem, UserList, UserMeta,
} from './AdminUsersPanel.styles.js'

const STATUS_LABEL = {
  pending: 'ממתין לאישור',
  approved: 'מאושר',
  blocked: 'חסום',
}

/**
 * Admin-only user approval (Settings). Renders nothing for non-admins:
 * /auth/me decides. Pending accounts cannot log in until approved
 * here; reject deletes a pending account, block/unblock toggles an
 * approved one without deleting its data.
 */
export default function AdminUsersPanel({ authService, adminService, notify, onError }) {
  const [me, setMe] = useState(null)
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const busy = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()

  const reload = useCallback(async () => {
    setError('')
    try {
      const who = await authService.me()
      setMe(who)
      if (who.is_admin) setUsers(await adminService.listUsers())
    } catch (err) {
      setError(err.message || 'שגיאה בטעינת המשתמשים')
    }
  }, [authService, adminService])

  useEffect(() => { reload() }, [reload])

  if (me && !me.is_admin) return null
  if (!me && !error) return null

  const act = async (user, action, confirmOptions, doneText) => {
    if (busy.current) return
    if (confirmOptions && !(await confirm(confirmOptions))) return
    busy.current = true
    setBusyId(user.id)
    try {
      await adminService[action](user.id)
      notify(doneText)
      setUsers(await adminService.listUsers())
    } catch (err) { onError(err.message) }
    finally { busy.current = false; setBusyId(null) }
  }

  const pendingCount = (users || []).filter(u => u.status === 'pending').length

  return (
    <Panel title="משתמשים ממתינים לאישור" icon="lock">
      <Muted as="p">
        חשבון חדש לא יכול להיכנס למערכת עד שתאשר אותו כאן.
        {pendingCount > 0
          ? ` יש כרגע ${pendingCount} ${pendingCount === 1 ? 'משתמש שממתין' : 'משתמשים שממתינים'} לאישור.`
          : ' אין כרגע משתמשים שממתינים לאישור.'}
      </Muted>
      {error && !users ? (
        <ErrorState title="לא הצלחנו לטעון את המשתמשים"
          message={error} onRetry={reload} />
      ) : !users ? (
        <EmptyState compact icon="lock" title="טוען משתמשים…" />
      ) : (
        <UserList>
          {users.map(user => (
            <UserItem key={user.id}>
              <UserEmail>{user.name ? <>{user.name} · </> : null}<bdi dir="ltr">{user.email}</bdi></UserEmail>
              <UserMeta>
                <StatusChip $status={user.status}>
                  {STATUS_LABEL[user.status] || user.status}
                </StatusChip>
                {user.is_admin && <span>מנהל המערכת</span>}
                {user.created_at && (
                  <span>נרשם ב־{new Date(user.created_at).toLocaleDateString('he-IL')}</span>
                )}
              </UserMeta>
              {user.status === 'pending' && (
                <>
                  <Button type="button" $variant="primary" $size="sm"
                    disabled={busyId !== null}
                    onClick={() => act(user, 'approveUser', null,
                      'המשתמש אושר, עכשיו הוא יכול להיכנס')}>
                    <Icon name="check" size={16} /> אישור
                  </Button>
                  <Button type="button" $variant="ghost" $size="sm"
                    disabled={busyId !== null}
                    onClick={() => act(user, 'rejectUser', {
                      title: 'דחיית משתמש',
                      message: `לדחות ולמחוק את החשבון של ${user.email}? הוא לא יוכל להיכנס, ואם ירצה יצטרך להירשם מחדש.`,
                      confirmLabel: 'דחה ומחק',
                      danger: true,
                    }, 'המשתמש נדחה ונמחק')}>
                    <Icon name="x" size={16} /> דחייה
                  </Button>
                </>
              )}
              {user.status === 'approved' && !user.is_admin && (
                <Button type="button" $variant="ghost" $size="sm"
                  disabled={busyId !== null}
                  onClick={() => act(user, 'blockUser', {
                    title: 'חסימת משתמש',
                    message: `לחסום את ${user.email}? הוא לא יוכל להיכנס עד שתשחרר את החסימה. הנתונים שלו לא יימחקו.`,
                    confirmLabel: 'חסום',
                    danger: true,
                  }, 'המשתמש נחסם')}>
                  <Icon name="lock" size={16} /> חסימה
                </Button>
              )}
              {user.status === 'blocked' && (
                <Button type="button" $variant="primary" $size="sm"
                  disabled={busyId !== null}
                  onClick={() => act(user, 'unblockUser', null,
                    'החסימה שוחררה, המשתמש יכול להיכנס')}>
                  <Icon name="check" size={16} /> שחרור חסימה
                </Button>
              )}
            </UserItem>
          ))}
        </UserList>
      )}
      {confirmDialog}
    </Panel>
  )
}
