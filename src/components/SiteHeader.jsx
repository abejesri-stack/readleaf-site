import { Link } from 'react-router-dom'
import { APP_STORE_URL } from '../links.js'

export default function SiteHeader() {
  return (
    <div className="site-header">
      <Link to="/" className="site-header__brand" aria-label="leaf home">
        <img src="/leaf-app-icon.png" alt="" width="28" height="28" />
        <span>leaf</span>
      </Link>
      <nav className="site-header__links" aria-label="Site">
        <Link to="/guides">Guides</Link>
        <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="site-header__download">
          Download free
        </a>
      </nav>
    </div>
  )
}
