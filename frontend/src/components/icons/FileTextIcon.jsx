import SvgIcon from './SvgIcon.jsx'

export default function FileTextIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M6 2.5h8l5 5V21.5H6Z"/>
      <path d="M14 2.5V8h5"/>
      <path d="M9 13h6"/>
      <path d="M9 17h6"/>
    </SvgIcon>
  )
}
