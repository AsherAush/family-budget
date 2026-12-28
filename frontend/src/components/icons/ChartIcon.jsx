import SvgIcon from './SvgIcon.jsx'

export default function ChartIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M4 4v16h16"/>
      <path d="M8 16v-5"/>
      <path d="M12 16V8"/>
      <path d="M16 16v-3"/>
    </SvgIcon>
  )
}
