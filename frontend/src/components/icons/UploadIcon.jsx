import SvgIcon from './SvgIcon.jsx'

export default function UploadIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 16V4"/>
      <path d="M6 10l6-6 6 6"/>
      <path d="M4 16v4h16v-4"/>
    </SvgIcon>
  )
}
