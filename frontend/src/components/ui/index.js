/**
 * UI primitives barrel. Import from here in new code:
 *   import { Panel, Button, Dialog, useConfirmDialog } from '../ui/index.js'
 * (paths vary by depth). Legacy styled EmptyState stays in text.js.
 */
export { Button } from './Button.jsx'
export { Card } from './Card.jsx'
export { Chip, ChipRow } from './Chip.jsx'
export { Dot } from './Dot.jsx'
export { Input, Textarea, fieldCss } from './fields.js'
export { Main, SkipLink, PageStack, Reveal, PageEnter } from './layout.js'
export { Muted, Pos, Neg, Amount, ErrorText, SectionTitle } from './text.js'
export { default as Select } from './Select.jsx'
export { default as Panel } from './Panel.jsx'
export { default as Dialog } from './Dialog.jsx'
export { default as ConfirmDialog } from './ConfirmDialog.jsx'
export { useConfirmDialog } from './useConfirmDialog.jsx'
export { default as Skeleton } from './Skeleton.jsx'
export { default as PageSkeleton } from './PageSkeleton.jsx'
export { default as KpiCard } from './KpiCard.jsx'
export { default as EmptyState } from './EmptyState.jsx'
export { default as ErrorState } from './ErrorState.jsx'
export { default as AmountInput, sanitizeAmount } from './AmountInput.jsx'
export { default as ProgressBar } from './ProgressBar.jsx'
