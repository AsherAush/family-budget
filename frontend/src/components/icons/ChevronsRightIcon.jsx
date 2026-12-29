import SvgIcon from './SvgIcon.jsx'

export default function ChevronsRightIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M13 6.5 18 12l-5 5.5" />
      <path d="M6 6.5 11 12l-5 5.5" />
    </SvgIcon>
  )
}
