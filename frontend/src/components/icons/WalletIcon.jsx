import SvgIcon from './SvgIcon.jsx'

export default function WalletIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M3 8a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>
      <path d="M3 8h17"/>
      <path d="M16.5 14h.01"/>
    </SvgIcon>
  )
}
