/**
 * Base for all stroke icons: 24x24 viewBox, no fill, currentColor
 * stroke. Individual icons (HomeIcon, WalletIcon, ...) supply only
 * their paths; sizing and the shared `icon` class live here.
 */
export default function SvgIcon({ size = 20, className, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? 'icon ' + className : 'icon'}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}
