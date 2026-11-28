import FeatureBadge from '../FeatureBadge.jsx'
import PhoneFrame from '../PhoneFrame.jsx'

export default function LibrarySection() {
  return (
    <section className="home-section home-section--tint">
      <div className="home-section__inner home-split home-split--reverse">
        <div className="home-split__visual">
          <PhoneFrame width={260}>
            <img
              src="/screenshots/screenshot-explore-new.png"
              alt="leaf Explore screen showing a shelf of free classic books"
              loading="lazy"
            />
          </PhoneFrame>
        </div>
        <div>
          <p className="home-eyebrow">Your library</p>
          <h2>Free classics built in. Your own books too.</h2>
          <p>
            Explore brings Standard Ebooks and Project Gutenberg into the app, so you can find a classic and start
            reading without hunting through archive pages.
          </p>
          <div className="home-badges">
            <FeatureBadge
              label="Your own files"
              desc="Open EPUB, PDF and Markdown files. Import many at once, or a whole folder with its subfolders."
            />
            <FeatureBadge
              label="PDFs that fit the phone"
              desc="leaf finds a PDF's columns and shows one at a time, so the text stays large and never runs off the side."
            />
            <FeatureBadge
              label="On all your devices"
              desc="Your books sync with iCloud for free. leaf Pro keeps progress, highlights, notes, journals and shelves in step."
            />
            <FeatureBadge
              label="Make it yours with leaf Pro"
              desc="More themes and typefaces, your own themes, and control over line, paragraph and letter spacing."
            />
          </div>
        </div>
      </div>
    </section>
  )
}
