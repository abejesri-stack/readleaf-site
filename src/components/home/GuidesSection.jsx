import { Link } from 'react-router-dom'

// Plain links with descriptive text, so readers and search engines can reach
// the guides from the homepage, not only from the header and footer.
const GUIDES = [
  { to: '/guides/best-free-read-aloud-apps-iphone', title: 'Best free read-aloud apps for iPhone', desc: 'What each one really gives you for free.' },
  { to: '/guides/how-to-have-books-read-aloud-on-iphone', title: 'How to have books read aloud on iPhone', desc: 'Every option, from Speak Screen to natural voices.' },
  { to: '/guides/how-to-read-standard-ebooks-on-iphone', title: 'How to read Standard Ebooks on iPhone', desc: 'Beautifully made free classics, step by step.' },
  { to: '/guides/how-to-read-project-gutenberg-books-on-iphone', title: 'How to read Project Gutenberg books on iPhone', desc: '70,000+ free books, and how to read them well.' },
  { to: '/guides/how-to-read-epub-files-on-iphone', title: 'How to read EPUB files on iPhone', desc: 'Open, import and organise your own ebooks.' },
  { to: '/guides/how-to-read-pdfs-on-iphone', title: 'How to read PDFs on iPhone', desc: 'Without pinching and dragging around the page.' },
  { to: '/guides/best-vertical-scrolling-ebook-apps-iphone', title: 'Best vertical scrolling ebook apps for iPhone', desc: 'Readers that turn the page with a swipe up.' },
]

export default function GuidesSection() {
  return (
    <section className="home-section home-guides" data-testid="guides-section">
      <div className="home-section__inner">
        <p className="home-eyebrow">Guides</p>
        <h2>Guides for reading on iPhone</h2>
        <ul className="guide-list">
          {GUIDES.map((guide) => (
            <li key={guide.to}>
              <Link to={guide.to}>
                <span className="guide-list__title">{guide.title}</span>
                <span className="guide-list__desc">{guide.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/guides" className="guide-list__all">All guides</Link>
      </div>
    </section>
  )
}
