import SvgIcon from './SvgIcon.jsx'

export default function RepeatIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M17 2.5 21 6.5l-4 4"/>
      <path d="M3 11v-1a4 4 0 0 1 4-4h14"/>
      <path d="M7 21.5 3 17.5l4-4"/>
      <path d="M21 13v1a4 4 0 0 1-4 4H3"/>
    </SvgIcon>
  )
}
