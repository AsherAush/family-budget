import { jsonPatch, jsonPost } from './client.js'

/**
 * Service layer: one small service per backend resource.
 * Components/hooks depend on these functions, never on URLs.
 */
export function createServices(client) {
  const authService = {
    register: (email, password) =>
      client.publicRequest('/auth/register', jsonPost({ email, password })),
    changePassword: (currentPassword, newPassword) =>
      client.request('/auth/change-password',
        jsonPost({ current_password: currentPassword, new_password: newPassword })),
    deleteAccount: (email, confirmation) =>
      client.request('/auth/delete-account', jsonPost({ email, confirmation })),
    config: () => client.publicRequest('/auth/config'),
    me: () => client.request('/auth/me'),
    googleLogin: credential =>
      client.publicRequest('/auth/google', jsonPost({ credential })),
    forgotPassword: email =>
      client.publicRequest('/auth/forgot-password', jsonPost({ email })),
    resetPassword: (token, newPassword) =>
      client.publicRequest('/auth/reset-password',
        jsonPost({ token, new_password: newPassword })),
    login: (email, password) =>
      client.publicRequest('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username: email, password }),
      }),
  }

  const transactionService = {
    list: month => client.request('/transactions?month=' + month),
    searchAll: q => client.request('/transactions?q=' + encodeURIComponent(q)),
    bulkDelete: ids => client.request('/transactions/bulk-delete', jsonPost({ ids })),
    create: transaction => client.request('/transactions', jsonPost(transaction)),
    remove: id => client.request('/transactions/' + id, { method: 'DELETE' }),
    update: (id, patch) => client.request('/transactions/' + id, jsonPatch(patch)),
    summary: month => client.request('/summary/' + month),
    suggest: q => client.request('/categorize/suggest?q=' + encodeURIComponent(q)),
  }

  const structureService = {
    get: () => client.request('/structure'),
  }

  const importService = {
    upload: (path, file) => {
      const formData = new FormData()
      formData.append('file', file)
      return client.request(path, { method: 'POST', body: formData })
    },
    bankStatement: file => importService.upload('/import/bank-csv', file),
    invoice: file => importService.upload('/import/invoice', file),
    excel: (file, year) => importService.upload('/import/excel?year=' + year, file),
  }

  const annualService = {
    get: year => client.request('/annual/' + year),
  }

  const balanceService = {
    get: () => client.request('/balance'),
    add: item => client.request('/balance', jsonPost(item)),
    remove: id => client.request('/balance/' + id, { method: 'DELETE' }),
  }

  const dataService = {
    deleteImported: () => client.request('/data/imported', { method: 'DELETE' }),
    deleteAll: () => client.request('/data/all', { method: 'DELETE' }),
  }

  const budgetService = {
    list: month => client.request('/budgets?month=' + month),
    create: budget => client.request('/budgets', jsonPost(budget)),
    remove: id => client.request('/budgets/' + id, { method: 'DELETE' }),
  }

  const recurringService = {
    list: () => client.request('/recurring'),
    create: item => client.request('/recurring', jsonPost(item)),
    remove: id => client.request('/recurring/' + id, { method: 'DELETE' }),
    generate: month => client.request('/recurring/generate/' + month, { method: 'POST' }),
  }

  const insightsService = {
    get: month => client.request('/insights/' + month),
  }

  const goalService = {
    list: () => client.request('/goals'),
    create: goal => client.request('/goals', jsonPost(goal)),
    update: (id, patch) => client.request('/goals/' + id, jsonPatch(patch)),
    remove: id => client.request('/goals/' + id, { method: 'DELETE' }),
  }

  const exportService = {
    downloadCsv: () => client.download('/export.csv', 'family-budget.csv'),
  }

  const reminderService = {
    get: () => client.request('/reminders'),
    save: settings => client.request('/reminders', { method: 'PUT',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) }),
    sendMonthEmail: month => client.request('/reports/month/email', jsonPost({ month })),
    listCustom: () => client.request('/reminders/custom'),
    createCustom: body => client.request('/reminders/custom', jsonPost(body)),
    updateCustom: (id, body) => client.request('/reminders/custom/' + id,
      { method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body) }),
    deleteCustom: id => client.request('/reminders/custom/' + id,
      { method: 'DELETE' }),
  }

  const backupService = {
    emailNow: () => client.request('/backup/email', { method: 'POST' }),
    download: () => client.download('/backup/export', 'family-budget-backup.json'),
    restore: (mode, backup) =>
      client.request('/backup/import', jsonPost({ mode, backup })),
  }

  // Learned categorization rules (GET/DELETE /category-rules exist on
  // the backend; rules are created by manual re-categorization only).
  const categoryRuleService = {
    list: () => client.request('/category-rules'),
    remove: id => client.request('/category-rules/' + id, { method: 'DELETE' }),
  }

  // Admin-only user approval (backend 403s for non-admins; the
  // Settings panel also hides itself unless /auth/me says is_admin).
  const adminService = {
    listUsers: () => client.request('/admin/users'),
    approveUser: id => client.request('/admin/users/' + id + '/approve', { method: 'POST' }),
    rejectUser: id => client.request('/admin/users/' + id + '/reject', { method: 'POST' }),
    blockUser: id => client.request('/admin/users/' + id + '/block', { method: 'POST' }),
    unblockUser: id => client.request('/admin/users/' + id + '/unblock', { method: 'POST' }),
  }

  // Family household sharing: invite by email, roles, accept/leave.
  // `list` is every workspace the user can switch between (own +
  // shared); the rest act on the ACTIVE household (X-Household-Id).
  const householdService = {
    list: () => client.request('/households'),
    get: () => client.request('/household'),
    rename: name => client.request('/household/name', jsonPatch({ name })),
    invite: (email, role) =>
      client.request('/household/invites', jsonPost({ email, role })),
    revokeInvite: id =>
      client.request('/household/invites/' + id, { method: 'DELETE' }),
    acceptInvite: id =>
      client.request('/household/invites/' + id + '/accept', { method: 'POST' }),
    declineInvite: id =>
      client.request('/household/invites/' + id + '/decline', { method: 'POST' }),
    setRole: (userId, role) =>
      client.request('/household/members/' + userId, jsonPatch({ role })),
    removeMember: userId =>
      client.request('/household/members/' + userId, { method: 'DELETE' }),
    leave: () => client.request('/household/leave', { method: 'POST' }),
  }

  return { authService, transactionService, structureService, importService, annualService, balanceService, dataService, budgetService, recurringService, insightsService, goalService, exportService, backupService, reminderService, categoryRuleService, adminService, householdService }
}
