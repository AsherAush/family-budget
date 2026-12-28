import SvgIcon from './SvgIcon.jsx'

export default function LeafIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15Z"/>
      <path d="M5 19c3-6 7-10 11-12"/>
    </SvgIcon>
  )
}
