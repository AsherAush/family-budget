import { useCallback, useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'

/**
 * Promise confirmation, drop-in for window.confirm:
 *   const [confirm, confirmDialog] = useConfirmDialog()
 *   const remove = async () => {
 *     if (!await confirm({ title: 'מחיקת תנועה', message: '…',
 *                          confirmLabel: 'מחק', danger: true })) return
 *     …
 *   }
 *   return <>{…}{confirmDialog}</>
 * A second confirm() while one is open resolves the first as cancelled.
 */
export function useConfirmDialog() {
  const [request, setRequest] = useState(null)
  const resolver = useRef(null)

  const settle = useCallback(value => {
    resolver.current?.(value)
    resolver.current = null
    setRequest(null)
  }, [])

  const confirm = useCallback(options => {
    resolver.current?.(false)
    setRequest(options || {})
    return new Promise(resolve => { resolver.current = resolve })
  }, [])

  const confirmDialog = (
    <ConfirmDialog
      open={Boolean(request)}
      {...(request || {})}
      onConfirm={() => settle(true)}
      onCancel={() => settle(false)}
    />
  )
  return [confirm, confirmDialog]
}

export default useConfirmDialog
