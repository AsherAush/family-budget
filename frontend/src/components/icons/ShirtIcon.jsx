import SvgIcon from './SvgIcon.jsx'

export default function ShirtIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>
    </SvgIcon>
  )
}
