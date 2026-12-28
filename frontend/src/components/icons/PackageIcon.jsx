import SvgIcon from './SvgIcon.jsx'

export default function PackageIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 2.8 21 7.5v9L12 21.2 3 16.5v-9Z"/>
      <path d="M3 7.5l9 4.7 9-4.7"/>
      <path d="M12 12.2v9"/>
      <path d="M7.5 5.2l9 4.7"/>
    </SvgIcon>
  )
}
