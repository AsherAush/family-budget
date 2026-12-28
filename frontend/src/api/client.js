const API_BASE = '/api'
const TOKEN_KEY = 'token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY) || '',
  set: token => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

async function parseError(response, fallback) {
  const data = await response.json().catch(() => ({}))
  return new Error(data.detail || fallback)
}

/**
 * Single HTTP boundary for the app: base URL, auth header,
 * 401 handling and error parsing live here and nowhere else.
 */
export function createApiClient({ token = '', onUnauthorized } = {}) {
  async function request(path, opts = {}) {
    const response = await fetch(API_BASE + path, {
      ...opts,
      headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + token },
    })
    if (response.status === 401) onUnauthorized?.()
    if (!response.ok) throw await parseError(response, 'שגיאה')
    return response.json()
  }

  // Unauthenticated calls (login/register): same error contract,
  // friendlier fallback message, as before.
  async function publicRequest(path, opts = {}) {
    const response = await fetch(API_BASE + path, opts)
    const data = await response.json().catch(() => ({ detail: 'שגיאת שרת, נסה שוב' }))
    if (!response.ok) throw new Error(data.detail || 'שגיאה')
    return data
  }

  async function download(path, filename) {
    const response = await fetch(API_BASE + path, {
      headers: { Authorization: 'Bearer ' + token },
    })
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
