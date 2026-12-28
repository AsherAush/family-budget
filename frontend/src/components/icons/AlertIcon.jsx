import SvgIcon from './SvgIcon.jsx'

export default function AlertIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 3.5 21.5 20h-19Z"/>
      <path d="M12 10v4"/>
      <path d="M12 17.2h.01"/>
    </SvgIcon>
  )
}
