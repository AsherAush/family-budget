import SvgIcon from './SvgIcon.jsx'

export default function SparklesIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9Z"/>
      <path d="M18.5 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z"/>
      <path d="M5.5 16l.5 1.5L7.5 18l-1.5.5L5.5 20l-.5-1.5L3.5 18l1.5-.5Z"/>
    </SvgIcon>
  )
}
