import Icon from './icons/Icon.jsx'
import { Banner, BannerText, CountBadge, GoButton } from './AdminPendingBanner.styles.js'

/**
 * Admin-only alert: new accounts waiting for approval. Shown on
 * every page until handled; tapping goes to Settings approval.
 * Count comes from /auth/me (pending_count), refreshed on navigation.
 */
export default function AdminPendingBanner({ count, onOpenSettings }) {
  if (!count) return null
  return (
    <Banner role="status">
      <Icon name="alert" size={18} />
      <BannerText>
        {count === 1
          ? 'משתמש חדש ממתין לאישור שלך'
          : `${count} משתמשים חדשים ממתינים לאישור שלך`}
      </BannerText>
      <CountBadge aria-hidden="true">{count}</CountBadge>
      <GoButton type="button" onClick={onOpenSettings}>
        לאישור בהגדרות
      </GoButton>
    </Banner>
  )
}
