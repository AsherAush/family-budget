import SvgIcon from './SvgIcon.jsx'

export default function ShoppingCartIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M2.5 3.5h2l2.6 12.5a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/>
      <circle cx="9.5" cy="20.5" r="1"/>
      <circle cx="17.5" cy="20.5" r="1"/>
    </SvgIcon>
  )
}
