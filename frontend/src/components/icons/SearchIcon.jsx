import SvgIcon from './SvgIcon.jsx'

export default function SearchIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="11" cy="11" r="7"/>
      <path d="M21 21l-4.3-4.3"/>
    </SvgIcon>
  )
}
