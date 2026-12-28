import SvgIcon from './SvgIcon.jsx'

export default function LandmarkIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 3 3 10h18Z"/>
      <path d="M6 18v-7"/>
      <path d="M10 18v-7"/>
      <path d="M14 18v-7"/>
      <path d="M18 18v-7"/>
      <path d="M3 21h18"/>
      <path d="M4 18h16"/>
    </SvgIcon>
  )
}
