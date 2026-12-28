import SvgIcon from './SvgIcon.jsx'

export default function EditIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M17 3.5a2.1 2.1 0 0 1 3 3L8 18.5 3 20l1.5-5Z"/>
      <path d="M15 5.5l3 3"/>
    </SvgIcon>
  )
}
