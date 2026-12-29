import Icon from './icons/Icon.jsx'
import { Banner, BannerText, DismissButton } from './GlobalErrorBanner.styles.js'

/** Dismissible global action-error banner (load errors use ErrorState). */
export default function GlobalErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <Banner role="alert">
      <Icon name="alert" size={18} />
      <BannerText>{message}</BannerText>
      <DismissButton type="button" onClick={onDismiss} title="סגירה" aria-label="סגירת הודעת השגיאה">
        <Icon name="x" size={16} />
      </DismissButton>
    </Banner>
  )
}
