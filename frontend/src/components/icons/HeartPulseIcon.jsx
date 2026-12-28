import SvgIcon from './SvgIcon.jsx'

export default function HeartPulseIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 20.5S3.5 15 3.5 9.3A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8.5 3.3c0 5.7-8.5 11.2-8.5 11.2Z"/>
      <path d="M7 12h2l1-2 2 4 1-2h4"/>
    </SvgIcon>
  )
}
