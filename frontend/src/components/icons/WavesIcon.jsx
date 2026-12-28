import SvgIcon from './SvgIcon.jsx'

export default function WavesIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M2 8c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 5-.8"/>
      <path d="M2 13c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 5-.8"/>
      <path d="M2 18c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 5-.8"/>
    </SvgIcon>
  )
}
