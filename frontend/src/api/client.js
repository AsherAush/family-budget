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

  return { request, publicRequest }
}

const jsonPost = body => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export { jsonPost }
