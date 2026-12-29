import { Button } from './Button.jsx'
import Dialog from './Dialog.jsx'

/**
 * Confirmation dialog built on Dialog (no native browser dialogs).
 * Callback API here; useConfirmDialog wraps it in a promise:
 *   const [confirm, confirmDialog] = useConfirmDialog()
 *   if (!await confirm({ title, message, danger: true })) return
 *   …render {confirmDialog} anywhere in the tree (it portals).
 */
export default function ConfirmDialog({
  open, title = 'אישור פעולה', message,
  confirmLabel = 'אישור', cancelLabel = 'ביטול',
  danger = false, busy = false, onConfirm, onCancel,
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      icon={danger ? 'alert' : 'info'}
      description={message}
      dismissible={!busy}
      footer={(
        <>
          <Button type="button" $variant="ghost" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button type="button" $variant={danger ? 'danger' : 'primary'}
                  $loading={busy} disabled={busy} onClick={onConfirm} autoFocus>
            {confirmLabel}
          </Button>
        </>
      )}
    />
  )
}
