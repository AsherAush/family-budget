/**
 * Undo pattern (Phase E): a single-item delete whose record can be
 * recreated through an existing create endpoint happens immediately,
 * with an undo toast — no confirmation dialog. Confirmation stays
 * only where undo is impossible: the danger zone (bulk deletes) and
 * learned category rules (no create endpoint). Undo recreates from a
 * snapshot taken before the delete, so the restored record gets a
 * new id; a failed restore surfaces an error toast, never silence.
 */
export function notifyUndo(notify, { text, restoredText, restore }) {
  notify(text, 'info', {
    action: {
      label: 'בטל',
      onAction: async () => {
        try {
          await restore()
          notify(restoredText)
        } catch (e) {
          notify('השחזור נכשל: ' + (e.message || 'נסה שוב'), 'error')
        }
      },
    },
  })
}

/** Create-payload snapshots (id/source/derived fields dropped). */
export const transactionSnapshot = t => ({
  type: t.type, category: t.category, subcategory: t.subcategory || '',
  amount: t.amount, note: t.note || '', date: t.date,
})
export const balanceSnapshot = (kind, item) => ({
  kind, name: item.name, amount: item.amount,
})
export const goalSnapshot = goal => ({
  name: goal.name, target_amount: goal.target_amount,
  saved_amount: goal.saved_amount || 0,
  ...(goal.target_date ? { target_date: goal.target_date } : {}),
})
export const recurringSnapshot = r => ({
  type: r.type, category: r.category, subcategory: r.subcategory || '',
  amount: r.amount, note: r.note || '', day_of_month: r.day_of_month,
})
export const budgetSnapshot = budget => ({
  category: budget.category, subcategory: budget.subcategory || '',
  monthly_limit: budget.monthly_limit,
})
