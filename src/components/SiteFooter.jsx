import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__links">
        <Link to="/guides">Guides</Link>
        <Link to="/guides/best-vertical-scrolling-ebook-apps-iphone">Vertical reading</Link>
        <Link to="/guides/best-free-read-aloud-apps-iphone">Read-aloud apps</Link>
        <Link to="/brand-facts">Brand facts</Link>
        <a href="/legal/">Privacy and terms</a>
      </div>
      <p>© {new Date().getFullYear()} leaf. Made with intent in Melbourne.</p>
    </footer>
  )
}
