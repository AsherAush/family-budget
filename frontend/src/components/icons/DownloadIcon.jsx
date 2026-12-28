import SvgIcon from './SvgIcon.jsx'

export default function DownloadIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 4v12"/>
      <path d="M6 10l6 6 6-6"/>
      <path d="M4 20h16"/>
    </SvgIcon>
  )
}
