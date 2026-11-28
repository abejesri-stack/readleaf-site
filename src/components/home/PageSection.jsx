import FeatureBadge from '../FeatureBadge.jsx'
import VerticalPageDemo from './VerticalPageDemo.jsx'

const FLOWS = [
  { name: 'Page Curl', desc: 'A real page, turned. Up by default, or sideways if you prefer.' },
  { name: 'Slide', desc: 'Each page settles into place with a swipe. Up or sideways.' },
  { name: 'Continuous', desc: 'One long, unbroken scroll.' },
]

export default function PageSection() {
  return (
    <section className="home-section" data-testid="page-section">
      <div className="home-section__inner home-split">
        <div>
          <p className="home-eyebrow">The page</p>
          <h2>Built for the phone.</h2>
          <p>
            Most ebook apps copy the paper page. leaf starts from the phone in your hand: by default a swipe up
            turns the page, the way your thumb already moves.
          </p>
          <ul className="flow-list">
            {FLOWS.map((flow) => (
              <li key={flow.name}>
                <span className="flow-list__name">{flow.name}</span>
                <span className="flow-list__desc">{flow.desc}</span>
              </li>
            ))}
          </ul>
          <div className="home-badges">
            <FeatureBadge
              label="Every page ends on a complete thought"
              desc="leaf breaks pages where the sentence ends, not wherever the screen runs out."
            />
            <FeatureBadge
              label="Read along"
              desc="A gentle pace with the current line, word or phrase lit. Line, Highlight or Word, your choice."
            />
            <FeatureBadge
              label="Pick up where you left off"
              desc="Every book opens where you stopped, down to the place on the page."
            />
          </div>
        </div>
        <div className="home-split__visual">
          <VerticalPageDemo />
        </div>
      </div>
    </section>
  )
}
