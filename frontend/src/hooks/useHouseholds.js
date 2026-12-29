import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const storageKey = email => 'active-household:' + email

function readStored(email) {
  if (!email) return null
  try {
    const value = localStorage.getItem(storageKey(email))
    return value === null || value === '' ? null : value
  } catch {
    return null
  }
}

function persist(email, id) {
  if (!email || id == null) return
  try { localStorage.setItem(storageKey(email), String(id)) } catch { /* private mode */ }
}

/**
 * Multi-workspace state: every household the user belongs to (their
 * own plus any shared one they were invited to) and which one is
 * active. The active id feeds createApiClient's X-Household-Id
 * header, so switching reloads all data against the other workspace.
 *
 * The last selection is persisted per user (`active-household:<email>`)
 * and read synchronously on first render — email comes from
 * localStorage via useAuth — so a returning user never flashes the
 * wrong workspace. Selection is tagged with its owner's email: when
 * the email changes (login as someone else, or /auth/me filling it
 * in for an old session) the derived active id is that user's stored
 * choice immediately, never the previous user's.
 *
 * `householdService` must be the token-only service (no household
 * header): GET /households then reports the server default as
 * active_household_id, which is the fallback when the stored/current
 * selection is no longer a membership (left, removed, stale).
 * `refresh()` re-fetches and re-validates after accept/leave/remove/
 * rename; it keeps the current selection while it is still valid,
 * or jumps to `options.selectId` when given. It resolves to
 * { households, active_household_id } or null on failure, in which
 * case the current selection is left untouched.
 * Logout clears the in-memory list; the per-email stored choice stays.
 */
export function useHouseholds({ token, email, householdService }) {
  const [households, setHouseholds] = useState([])
  const [selection, setSelection] = useState(
    () => ({ email: email || '', id: readStored(email) }))
  const [loading, setLoading] = useState(false)
  const seqRef = useRef(0)
  const emailRef = useRef(email)
  emailRef.current = email

  // Derived, so an email change takes effect in the same render.
  const activeId = selection.email === (email || '')
    ? selection.id
    : readStored(email)
  const activeRef = useRef(activeId)
  activeRef.current = activeId

  const select = useCallback(id => {
    setSelection({ email: emailRef.current || '', id })
    persist(emailRef.current, id)
  }, [])

  const refresh = useCallback(async (options = {}) => {
    if (!token) return null
    const seq = ++seqRef.current
    const forEmail = email
    const currentId = activeRef.current
    setLoading(true)
    try {
      const data = await householdService.list()
      // Drop out-of-order responses and results for a previous user.
      if (seq !== seqRef.current || emailRef.current !== forEmail) return null
      const list = data?.households || []
      const find = id => (id == null
        ? undefined
        : list.find(h => String(h.id) === String(id)))
      const chosen = find(options.selectId)
        || find(currentId)
        || find(readStored(forEmail))
        || find(data?.active_household_id)
        || list[0]
        || null
      setHouseholds(list)
      const chosenId = chosen ? chosen.id : null
      setSelection({ email: forEmail || '', id: chosenId })
      persist(forEmail, chosenId)
      return { households: list, active_household_id: chosenId }
    } catch {
      return null
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [token, email, householdService])

  // Fetch + validate on login / email becoming known. The service is
  // token-only, so switching workspace does not retrigger this.
  useEffect(() => {
    if (!token) {
      seqRef.current += 1
      setHouseholds([])
      setLoading(false)
      return
    }
    refresh()
  }, [token, refresh])

  const activeHousehold = useMemo(
    () => households.find(h => String(h.id) === String(activeId)) || null,
    [households, activeId],
  )

  return {
    households,
    // No workspace is active while logged out; the stored per-email
    // choice survives for the next login.
    activeId: token ? activeId : null,
    activeHousehold: token ? activeHousehold : null,
    isViewer: !!token && activeHousehold?.role === 'viewer',
    loading,
    select,
    refresh,
  }
}
