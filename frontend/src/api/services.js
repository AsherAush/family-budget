import { jsonPost } from './client.js'

/**
 * Service layer: one small service per backend resource.
 * Components/hooks depend on these functions, never on URLs.
 */
export function createServices(client) {
  const authService = {
    register: (email, password) =>
      client.publicRequest('/auth/register', jsonPost({ email, password })),
    login: (email, password) =>
      client.publicRequest('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username: email, password }),
      }),
  }

  const transactionService = {
    list: month => client.request('/transactions?month=' + month),
    create: transaction => client.request('/transactions', jsonPost(transaction)),
    remove: id => client.request('/transactions/' + id, { method: 'DELETE' }),
    summary: month => client.request('/summary/' + month),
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

  return { authService, transactionService, structureService, importService, annualService, balanceService, dataService }
}
