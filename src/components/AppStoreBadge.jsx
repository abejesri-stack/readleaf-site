import { APP_STORE_URL } from '../links.js'

export default function AppStoreBadge() {
  return (
    <a
      href={APP_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download leaf on the App Store"
      className="app-store-badge"
    >
      {/* Apple's official badge artwork: Apple's guidelines don't allow redrawing it */}
      <img src="/app-store-badge.svg" alt="Download on the App Store" width="162" height="54" />
    </a>
  )
}
