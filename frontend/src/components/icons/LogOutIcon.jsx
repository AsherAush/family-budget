import SvgIcon from './SvgIcon.jsx'

export default function LogOutIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <path d="M16 17l5-5-5-5"/>
      <path d="M21 12H9"/>
    </SvgIcon>
  )
}
