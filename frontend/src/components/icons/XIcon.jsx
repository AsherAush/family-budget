import SvgIcon from './SvgIcon.jsx'

export default function XIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M6 6l12 12"/>
      <path d="M18 6 6 18"/>
    </SvgIcon>
  )
}
