import SvgIcon from './SvgIcon.jsx'

export default function PaletteIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.6-2.2-.3-1 .5-1.8 1.7-1.8H17a4 4 0 0 0 4-4c0-5-4-10-9-10Z"/>
      <path d="M7.5 10.5h.01"/>
      <path d="M12 7.5h.01"/>
      <path d="M16.5 10.5h.01"/>
    </SvgIcon>
  )
}
