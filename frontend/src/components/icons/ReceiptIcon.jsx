import SvgIcon from './SvgIcon.jsx'

export default function ReceiptIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M6 2.5h12V21l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21Z"/>
      <path d="M9 7h6"/>
      <path d="M9 11h6"/>
      <path d="M9 15h4"/>
    </SvgIcon>
  )
}
