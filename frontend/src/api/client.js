const API_BASE = '/api'
const TOKEN_KEY = 'token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY) || '',
  set: token => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

function detailText(detail, fallback) {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return 'הנתונים לא תקינים, בדוק את השדות'
  return fallback
}
async function parseError(response, fallback) {
  const data = await response.json().catch(() => ({}))
  return new Error(detailText(data.detail, fallback))
}

/**
 * Single HTTP boundary for the app: base URL, auth header,
 * 401 handling and error parsing live here and nowhere else.
 * `householdId` selects the active workspace (own vs shared):
 * when set it rides on every authenticated request/download as
 * X-Household-Id; when unset the backend default applies (shared
 * if invited, else own). Callers cannot override either header.
 */
export function createApiClient({ token = '', householdId, onUnauthorized } = {}) {
  const authHeaders = {
    Authorization: 'Bearer ' + token,
    ...(householdId != null && householdId !== ''
      ? { 'X-Household-Id': String(householdId) } : {}),
  }

  async function request(path, opts = {}) {
    const response = await fetch(API_BASE + path, {
      ...opts,
      headers: { ...(opts.headers || {}), ...authHeaders },
    })
    if (response.status === 401) onUnauthorized?.()
    if (!response.ok) throw await parseError(response, 'שגיאה')
    if (response.status === 204) return null
    return response.json()
  }

  // Unauthenticated calls (login/register): same error contract,
  // friendlier fallback message, as before.
  async function publicRequest(path, opts = {}) {
    const response = await fetch(API_BASE + path, opts)
    const data = await response.json().catch(() => ({ detail: 'שגיאת שרת, נסה שוב' }))
    if (!response.ok) throw new Error(detailText(data.detail, 'שגיאה'))
    return data
  }

  async function download(path, filename) {
    const response = await fetch(API_BASE + path, { headers: authHeaders })
    if (response.status === 401) onUnauthorized?.()
    if (!response.ok) throw await parseError(response, 'שגיאה בייצוא')
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return { request, publicRequest, download }
}

const jsonPost = body => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
const jsonPatch = body => ({
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export { jsonPost, jsonPatch }
