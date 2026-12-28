import SvgIcon from './SvgIcon.jsx'

export default function TrophyIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0Z"/>
      <path d="M7 5H4.5A2.5 2.5 0 0 0 7 10"/>
      <path d="M17 5h2.5A2.5 2.5 0 0 1 17 10"/>
      <path d="M12 14v4"/>
      <path d="M8 21h8"/>
      <path d="M10 18h4l.5 3h-5Z"/>
    </SvgIcon>
  )
}
