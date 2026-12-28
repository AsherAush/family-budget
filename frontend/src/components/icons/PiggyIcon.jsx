import SvgIcon from './SvgIcon.jsx'

export default function PiggyIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="12" cy="4" r="2"/>
      <path d="M10 8.5h4"/>
      <path d="M4 13.5a7 6 0 0 1 14 0c0 2-1 3.5-2.5 4.5L15 21.5h-3l-.8-1.5H9L8 21.5H5.5L5 18c-.6-1.2-1-2.8-1-4.5Z"/>
      <path d="M7.5 9 6.5 5.8 10 7.2"/>
      <path d="M15.5 12.5h.01"/>
    </SvgIcon>
  )
}
