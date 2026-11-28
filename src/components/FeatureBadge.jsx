export default function FeatureBadge({ label, desc }) {
  return (
    <div className="feature-badge">
      <span className="feature-badge__tick" aria-hidden="true">
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div>
        <p className="feature-badge__label">{label}</p>
        <p className="feature-badge__desc">{desc}</p>
      </div>
    </div>
  )
}
