import SvgIcon from './SvgIcon.jsx'

export default function GraduationCapIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 4 22 9l-10 5L2 9Z"/>
      <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/>
      <path d="M22 9v6"/>
    </SvgIcon>
  )
}
