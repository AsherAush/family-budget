import { useCallback, useEffect, useRef, useState } from 'react'
import { TYPE_META } from '../../domain/constants.js'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ErrorState from '../ui/ErrorState.jsx'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import { Muted } from '../ui/text.js'
import {
  RuleItem, RuleList, RulePattern, RuleTarget, RulesHead,
} from './CategoryRulesPanel.styles.js'

/**
 * Learned categorization rules management (GET/DELETE
 * /category-rules). Rules are learned when a transaction is
 * manually re-categorized, and they win over the generic keyword
 * rules on the next bank/invoice import. Deleting a rule only
 * affects future imports — existing transactions stay as they are.
 */
export default function CategoryRulesPanel({ categoryRuleService, notify, onError }) {
  const [rules, setRules] = useState(null)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()

  const reload = useCallback(async () => {
    setError('')
    try {
      setRules(await categoryRuleService.list())
    } catch (err) {
      setError(err.message || 'שגיאה בטעינת הכללים הנלמדים')
    }
  }, [categoryRuleService])

  useEffect(() => { reload() }, [reload])

  const remove = async rule => {
    if (deleting.current) return
    const ok = await confirm({
      title: 'מחיקת כלל נלמד',
      message: `למחוק את הכלל שממפה "${rule.pattern}" ל${rule.category}? תנועות קיימות לא ישתנו; בייבוא הבא הקיטלוג יחזור לכללים הכלליים.`,
      confirmLabel: 'מחק כלל',
      danger: true,
    })
    if (!ok) return
    deleting.current = true
    setDeletingId(rule.id)
    try {
      await categoryRuleService.remove(rule.id)
      setRules(prev => (prev || []).filter(r => r.id !== rule.id))
      notify('הכלל הנלמד נמחק', 'info')
    } catch (err) { onError(err.message) }
    finally { deleting.current = false; setDeletingId(null) }
  }

  return (
    <div>
      <RulesHead>
        <h3><Icon name="sparkles" size={18} /> כללי קיטלוג נלמדים</h3>
      </RulesHead>
      <Muted as="p">
        כשמשנים ידנית קטגוריה של תנועה, המערכת לומדת את זה: בייבוא הבא,
        תנועה עם אותו תיאור תיכנס אוטומטית לקטגוריה שבחרת. כאן אפשר לראות
        את הכללים שנלמדו ולמחוק כלל שלא מתאים יותר.
      </Muted>
      {error && !rules ? (
        <ErrorState title="לא הצלחנו לטעון את הכללים הנלמדים"
          message={error} onRetry={reload} />
      ) : !rules ? (
        <EmptyState compact icon="sparkles" title="טוען כללים נלמדים…" />
      ) : rules.length ? (
        <RuleList>
          {rules.map(rule => (
            <RuleItem key={rule.id}>
              <RulePattern><bdi>{rule.pattern}</bdi></RulePattern>
              <Icon name="chevron-left" size={16} aria-hidden="true" />
              <RuleTarget>
                <CategoryIcon category={rule.category} size={16} />
                {TYPE_META[rule.type]?.singular || rule.type} · {rule.category}
                {rule.subcategory ? ' · ' + rule.subcategory : ''}
              </RuleTarget>
              <Button type="button" $variant="ghost" $size="sm"
                disabled={deletingId !== null}
                aria-label={'מחיקת הכלל הנלמד עבור ' + rule.pattern}
                onClick={() => remove(rule)}>
                <Icon name="trash" size={16} /> מחק
              </Button>
            </RuleItem>
          ))}
        </RuleList>
      ) : (
        <EmptyState compact icon="sprout" title="עדיין לא נלמדו כללים"
          description="שנה ידנית קטגוריה של תנועה בעמוד החודשי, והכלל יופיע כאן." />
      )}
      {confirmDialog}
    </div>
  )
}
