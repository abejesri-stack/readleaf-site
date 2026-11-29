import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../seo.js'
import { guideAuthor, guideByline } from '../author.js'
import SiteHeader from '../components/SiteHeader.jsx'
import SiteFooter from '../components/SiteFooter.jsx'

const guideUrl = 'https://readleaf.co/guides/best-free-read-aloud-apps-iphone'
const checked = '29 Nov 2026'

const title = 'Best Free Read-Aloud Apps for iPhone in 2026'
const description =
  'The best free apps that read books aloud on iPhone in 2026, compared on what is really free, how natural the voices sound, offline listening, and following along with the words: leaf, Sandbook, Speak Screen, Kindle, ElevenReader, NaturalReader and Speechify.'

// Each app has one anchor, used by the ItemList schema and the table.
const apps = [
  {
    id: 'leaf',
    name: 'leaf',
    bestFor: 'Reading and listening together',
    free: "Apple's voices, unlimited. Nineteen natural leaf voices, 20 minutes a day (unlimited with leaf Pro).",
    voices: 'leaf voices and Apple voices, both on your iPhone',
    offline: 'Yes',
    follow: 'Yes: the line, sentence or word lights up as it is read',
    source: { label: 'leaf on the App Store', href: 'https://apps.apple.com/app/leaf-ebook-reader/id6758810936' },
  },
  {
    id: 'sandbook',
    name: 'Sandbook',
    bestFor: 'The most free listening with natural voices',
    free: 'Everything: no subscription, account or listening limit.',
    voices: '41 natural voices, on your iPhone',
    offline: 'Yes',
    follow: 'Yes: the sentence is tinted and the word marked',
    source: { label: 'sandbook.app', href: 'https://sandbook.app/' },
  },
  {
    id: 'speak-screen',
    name: 'Speak Screen and Apple Books',
    bestFor: 'Nothing to install',
    free: 'Built into every iPhone.',
    voices: "Apple's voices, on your iPhone",
    offline: 'Yes',
    follow: 'Optional highlighting',
    source: { label: 'Apple Support', href: 'https://support.apple.com/guide/iphone/hear-iphone-speak-the-screen-selected-text-iph96b214f0/ios' },
  },
  {
    id: 'kindle',
    name: 'Kindle Assistive Reader',
    bestFor: 'Kindle books',
    free: 'Free in the Kindle app, for Kindle books that support it.',
    voices: "Apple's voices, on your iPhone",
    offline: 'Yes, for downloaded books',
    follow: 'Yes',
    source: { label: 'Amazon Help', href: 'https://www.amazon.com/gp/help/customer/display.html?nodeId=TqLHvK6eo6O7DJVQoZ' },
  },
  {
    id: 'elevenreader',
    name: 'ElevenReader',
    bestFor: 'The most expressive voices, if you mostly listen',
    free: '10 hours of AI voices a month. Ultra is $11 a month or $99 a year.',
    voices: '1,000+ AI voices, generated in the cloud',
    offline: 'Paid (Ultra) only',
    follow: 'Yes',
    source: { label: 'elevenreader.io/pricing', href: 'https://elevenreader.io/pricing' },
  },
  {
    id: 'naturalreader',
    name: 'NaturalReader',
    bestFor: 'Documents on phone and computer',
    free: 'Unlimited basic voices; AI voices 5 minutes a day.',
    voices: 'Basic and AI voices, in the cloud',
    offline: 'Not stated',
    follow: 'Yes',
    source: { label: 'naturalreaders.com', href: 'https://www.naturalreaders.com/webapp.html' },
  },
  {
    id: 'speechify',
    name: 'Speechify',
    bestFor: 'Study material and web pages',
    free: '10 basic voices, up to 1.5× speed. Premium is $29 a month or $139 a year.',
    voices: 'Basic voices free; 400+ natural voices paid',
    offline: 'Not stated',
    follow: 'Yes',
    source: { label: 'speechify.com/pricing', href: 'https://speechify.com/pricing/' },
  },
]

const faqItems = [
  {
    q: 'What is the best free read-aloud app for iPhone?',
    a: 'It depends on what you read. For ebooks you want to read and hear at the same time, leaf reads aloud for free with each line lighting up, and its natural leaf voices are free for 20 minutes a day. For the most free listening with natural voices, Sandbook has no limits at all. For a quick listen with nothing to install, use Speak Screen, which is built into every iPhone.',
  },
  {
    q: 'Which free read-aloud apps work offline?',
    a: "Apps whose voices run on the iPhone itself: leaf, Sandbook, Speak Screen and Kindle's Assistive Reader all read aloud in airplane mode once the book is on your phone. Cloud voices need a connection; ElevenReader keeps offline downloads for its paid Ultra plan.",
  },
  {
    q: 'Can I follow along with the words as they are read?',
    a: 'Yes. leaf lights up the line, the sentence or the word being read, and you choose which. Sandbook tints the sentence and marks the word, Kindle highlights as it reads, and Speak Screen can highlight if you turn on Highlight Content in Settings.',
  },
  {
    q: 'Are natural AI voices free on iPhone?',
    a: 'Some are. Sandbook and leaf both run natural voices on the iPhone: Sandbook with no limit, leaf for 20 minutes a day (unlimited with leaf Pro). Cloud apps give a free allowance instead: 10 hours a month in ElevenReader and 5 minutes a day of AI voices in NaturalReader. Apple’s own Enhanced and Premium voices are also free and a big step up from the default voice.',
  },
  {
    q: 'Can I get human-narrated audiobooks for free?',
    a: 'Yes. LibriVox has volunteer recordings of public-domain books, and Libby lends audiobooks with a library card. Text-to-speech fills the gap for books nobody has recorded, and for reading and listening at the same time.',
  },
]

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  datePublished: '2026-11-29',
  dateModified: '2026-11-29',
  author: guideAuthor,
  publisher: { '@type': 'Organization', name: 'leaf', alternateName: 'leaf: eBook Reader', url: 'https://readleaf.co/' },
  image: 'https://readleaf.co/screenshots/screenshot-readalong.png',
  url: guideUrl,
  mainEntityOfPage: guideUrl,
  citation: apps.map((app) => app.source.href),
}

const listSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Free read-aloud apps for iPhone',
  itemListElement: apps.map((app, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: app.name,
    url: `${guideUrl}#${app.id}`,
  })),
}

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
}

const textStyle = {
  fontFamily: 'var(--font-sans)',
  fontSize: '1rem',
  lineHeight: 1.8,
  color: 'var(--color-ink-light)',
}
const paragraph = { ...textStyle, marginBottom: 'var(--space-3)' }
const headingStyle = { fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 'var(--space-4)' }
const appHeadingStyle = { fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: 'var(--space-2)', scrollMarginTop: 'var(--space-6)' }
const eyebrowStyle = {
  fontFamily: 'var(--font-sans)',
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  color: 'var(--color-accent)',
  marginBottom: 'var(--space-3)',
  fontWeight: 600,
}
const cellStyle = { padding: '0.9rem', borderBottom: '1px solid rgba(43,43,43,0.08)', verticalAlign: 'top', color: 'var(--color-ink-light)' }
const headCellStyle = { textAlign: 'left', padding: '0.9rem', borderBottom: '1px solid rgba(43,43,43,0.16)' }
const strong = { color: 'var(--color-ink)' }
const linkStyle = { color: 'var(--color-ink)' }

function AppSection({ app, children }) {
  return (
    <section style={{ marginBottom: 'var(--space-8)' }}>
      <h3 id={app.id} style={appHeadingStyle}>{app.name}</h3>
      <p style={{ ...eyebrowStyle, marginBottom: 'var(--space-3)' }}>Best for: {app.bestFor}</p>
      {children}
      <p style={{ ...textStyle, fontSize: '0.85rem' }}>
        Source:{' '}
        <a href={app.source.href} target="_blank" rel="noopener noreferrer" style={linkStyle}>{app.source.label}</a>, checked {checked}.
      </p>
    </section>
  )
}

const byId = Object.fromEntries(apps.map((app) => [app.id, app]))

export default function BestFreeReadAloudAppsPage() {
  useEffect(() => {
    setPageMeta({ title: `${title} | leaf`, description, canonical: guideUrl })

    const schemas = [
      { id: 'free-read-aloud-apps-article-schema', data: articleSchema },
      { id: 'free-read-aloud-apps-list-schema', data: listSchema },
      { id: 'free-read-aloud-apps-faq-schema', data: faqSchema },
    ]
    schemas.forEach(({ id, data }) => {
      let el = document.getElementById(id)
      if (!el) {
        el = document.createElement('script')
        el.id = id
        el.type = 'application/ld+json'
        document.head.appendChild(el)
      }
      el.textContent = JSON.stringify(data)
    })
    return () => schemas.forEach(({ id }) => document.getElementById(id)?.remove())
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-oatmeal)', color: 'var(--color-ink)' }}>
      <SiteHeader />

      <header style={{ padding: 'var(--space-16) var(--space-4) var(--space-8)', maxWidth: '840px', margin: '0 auto' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-accent)', marginBottom: 'var(--space-4)' }}>
          Guide · Updated November 2026 · By {guideByline}
        </p>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.25rem, 5vw, 3.6rem)', lineHeight: 1.15, marginBottom: 'var(--space-6)' }}>
          {title}
        </h1>
        <p style={{ ...textStyle, fontSize: '1.125rem' }}>
          Plenty of iPhone apps will read a book to you for free, but &ldquo;free&rdquo; means very different things: unlimited robotic voices, a few minutes a day of natural ones, or an hour allowance that runs out. This guide compares what each app really gives you for nothing, how natural it sounds, whether it works offline, and whether you can follow the words as they are read.
        </p>
        <p style={{ ...textStyle, fontSize: '0.82rem', marginTop: 'var(--space-4)' }}>
          Written by {guideByline}, November 29, 2026. I make leaf, so it is on this list; I have tried to be as fair to the others as to my own app. Every price and limit below was checked against the company&rsquo;s own page on {checked} and is linked.
        </p>
      </header>

      <main style={{ maxWidth: '920px', margin: '0 auto', padding: '0 var(--space-4) var(--space-16)' }}>
        <section style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-10)', background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(43,43,43,0.08)', borderRadius: '8px' }}>
          <p style={eyebrowStyle}>Quick answer</p>
          <p style={{ ...textStyle, color: 'var(--color-ink)', margin: 0 }}>
            To read and listen to ebooks at the same time, use leaf: it reads aloud free and offline while each line lights up, with natural leaf voices free for 20 minutes a day. For the most free listening with natural voices, Sandbook has no limits. With nothing to install, turn on Speak Screen. If you mostly listen and want the most expressive voices, ElevenReader gives you 10 free hours a month.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <h2 style={headingStyle}>What &ldquo;free&rdquo; means here</h2>
          <p style={paragraph}>
            <strong style={strong}>Apple&rsquo;s voices, on your iPhone.</strong> Free, unlimited and offline in every app that uses them. The default voice sounds flat, but the Enhanced and Premium voices, a free download in Settings, are far better.
          </p>
          <p style={paragraph}>
            <strong style={strong}>Natural voices on your iPhone.</strong> AI voices small enough to run on the phone itself, so they work offline and your books never leave the device. leaf and Sandbook both use them.
          </p>
          <p style={textStyle}>
            <strong style={strong}>Cloud AI voices.</strong> The most expressive voices, generated on the company&rsquo;s servers. The free plans give a monthly or daily allowance, offline listening is usually paid, and your text is sent to their servers.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <h2 style={headingStyle}>The apps compared</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: '820px', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              <thead>
                <tr>
                  <th style={headCellStyle}>App</th>
                  <th style={headCellStyle}>What&rsquo;s free</th>
                  <th style={headCellStyle}>Voices</th>
                  <th style={headCellStyle}>Offline</th>
                  <th style={headCellStyle}>Follow the words</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app.id}>
                    <td style={{ ...cellStyle, fontWeight: 700, color: 'var(--color-ink)' }}>
                      <a href={`#${app.id}`} style={linkStyle}>{app.name}</a>
                    </td>
                    <td style={cellStyle}>{app.free}</td>
                    <td style={cellStyle}>{app.voices}</td>
                    <td style={cellStyle}>{app.offline}</td>
                    <td style={cellStyle}>{app.follow}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ ...textStyle, fontSize: '0.85rem', marginTop: 'var(--space-3)' }}>
            Checked against each company&rsquo;s own page on {checked}. Prices are in US dollars and can change.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <h2 style={headingStyle}>The apps, one by one</h2>

          <AppSection app={byId.leaf}>
            <p style={paragraph}>
              leaf is an ebook reader first, and the voice is part of reading rather than a separate player. Start read-along and the page is read aloud while the line you are on lights up; you can switch to lighting the sentence or the single word instead. Read with your eyes, your ears or both, and switch whenever you like.
            </p>
            <p style={paragraph}>
              <strong style={strong}>Free:</strong> Apple&rsquo;s voices, unlimited, always. Nineteen natural leaf voices for 20 minutes a day, unlimited with leaf Pro. They run on your iPhone, so they work offline and your books are never uploaded.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-5)', alignItems: 'start', margin: 'var(--space-4) 0' }}>
              <div>
                <p style={{ ...paragraph, color: 'var(--color-ink)', fontWeight: 600 }}>What else leaf does</p>
                <ul style={{ ...textStyle, paddingLeft: '1.2rem', margin: 0 }}>
                  <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Three ways to follow along:</strong> light up the whole line, the sentence with a marker on the word, or just the word.</li>
                  <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Read-along without the voice:</strong> the highlight moves at a pace you choose, from 100 to 350 words a minute, to keep you reading steadily.</li>
                  <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Built for the phone:</strong> swipe up to turn the page with a page curl or a slide, or scroll continuously.</li>
                  <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Keeps reading with the screen locked,</strong> with play, pause and skip back on the lock screen and your headphones.</li>
                  <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>PDFs read aloud column by column,</strong> not across the page.</li>
                  <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>70,000+ free classics</strong> from Standard Ebooks and Project Gutenberg in its Explore tab, plus your own EPUB, Markdown and PDF files.</li>
                  <li><strong style={strong}>No account, no ads,</strong> no streaks or goals.</li>
                </ul>
              </div>
              <figure style={{ margin: 0, textAlign: 'center' }}>
                <img
                  src="/screenshots/screenshot-readalong.png"
                  alt="leaf reading a book aloud on iPhone, with the line being read lit and the rest of the page softened"
                  width="260"
                  height="563"
                  loading="lazy"
                  style={{ width: 'min(100%, 260px)', height: 'auto', borderRadius: '24px', boxShadow: '0 24px 60px rgba(43,43,43,0.16)', border: '1px solid rgba(43,43,43,0.08)' }}
                />
                <figcaption style={{ ...textStyle, fontSize: '0.85rem', lineHeight: 1.5, marginTop: 'var(--space-2)' }}>
                  The line being read lights up; the rest stays readable.
                </figcaption>
              </figure>
            </div>
            <p style={paragraph}>
              <strong style={strong}>Limits:</strong> leaf voices read English books, on iPhones with 6 GB of memory or more. There are no cloud voices.
            </p>
          </AppSection>

          <AppSection app={byId.sandbook}>
            <p style={paragraph}>
              Sandbook runs the same kind of natural voices on your iPhone, 41 of them, and gives them away with no subscription, no account and no listening limit. It tints the sentence being read and marks the word. If you want the most natural-voice listening for nothing, it is the one to beat.
            </p>
            <p style={paragraph}>
              It imports EPUB, PDF, Word, TXT, RTF, Markdown and HTML files, reads photos of printed pages, and has a shelf of 262 free classics in six languages. It is built around listening; leaf is built around reading, with more reading layouts and far more free classics.
            </p>
          </AppSection>

          <AppSection app={byId['speak-screen']}>
            <p style={paragraph}>
              Speak Screen reads whatever is on screen in almost any app. Turn it on in Settings, Accessibility, Spoken Content, then swipe down from the top with two fingers. In Apple Books it turns the pages as it reads.
            </p>
            <p style={paragraph}>
              It is a general accessibility tool rather than a reading mode: you start it each time and it does not remember your place. Download an Enhanced or Premium voice in the same settings for a much more natural sound.
            </p>
          </AppSection>

          <AppSection app={byId.kindle}>
            <p style={paragraph}>
              The Kindle app&rsquo;s Assistive Reader reads Kindle books aloud with Apple&rsquo;s voices and highlights as it goes. It only works with Kindle books that support it, so not your own EPUB files.
            </p>
          </AppSection>

          <AppSection app={byId.elevenreader}>
            <p style={paragraph}>
              ElevenReader, from ElevenLabs, has the most expressive voices here, especially for dialogue. The free plan gives 10 hours of AI listening a month, roughly one novel, and you can import EPUB and PDF files.
            </p>
            <p style={paragraph}>
              Offline listening is part of the paid Ultra plan ($11 a month or $99 a year), and the voices are generated on ElevenLabs&rsquo; servers. It is built for listening more than for reading on the page.
            </p>
          </AppSection>

          <AppSection app={byId.naturalreader}>
            <p style={paragraph}>
              NaturalReader&rsquo;s free plan has unlimited listening with its basic voices and 5 minutes a day of AI voices. It reads PDFs, Word documents, ePub and web pages, and works across phone and computer. The paid plans start at $20.90 a month or $119 a year on the web.
            </p>
          </AppSection>

          <AppSection app={byId.speechify}>
            <p style={paragraph}>
              Speechify is built for getting through documents, web pages and study material. Its free plan has 10 basic voices at up to 1.5× speed; the 400+ natural voices and faster speeds are in Premium, at $29 a month or $139 a year.
            </p>
          </AppSection>
        </section>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <h2 style={headingStyle}>Free to try, then paid</h2>
          <p style={paragraph}>
            <strong style={strong}>CocoReader</strong> turns 1,500+ free Standard Ebooks classics and your own EPUBs, PDFs and photos of pages into audio, with word-by-word highlighting and offline listening once a voice is downloaded. It is free to download, but full access is a Pro subscription ($29.99 a year on the App Store, with a 7-day trial). Source:{' '}
            <a href="https://www.cocoreader.cc/" target="_blank" rel="noopener noreferrer" style={linkStyle}>cocoreader.cc</a>, checked {checked}.
          </p>
          <p style={textStyle}>
            <strong style={strong}>Voice Dream Reader</strong> has been a favourite of blind and low-vision readers for years, with deep control over voices and navigation, and reads EPUB and PDF. It needs a subscription after a free trial. Source:{' '}
            <a href="https://apps.apple.com/us/app/voice-dream-reader/id496177674" target="_blank" rel="noopener noreferrer" style={linkStyle}>App Store</a>, checked {checked}.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <h2 style={headingStyle}>Which one to use</h2>
          <ul style={{ ...textStyle, paddingLeft: '1.3rem' }}>
            <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Read and listen at once, ebooks and free classics:</strong> leaf.</li>
            <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Most natural-voice listening for nothing:</strong> Sandbook.</li>
            <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Nothing to install:</strong> Speak Screen.</li>
            <li style={{ marginBottom: 'var(--space-2)' }}><strong style={strong}>Your Kindle library:</strong> Kindle&rsquo;s Assistive Reader.</li>
            <li><strong style={strong}>The most expressive voices, mostly listening:</strong> ElevenReader.</li>
          </ul>
          <p style={{ ...textStyle, marginTop: 'var(--space-4)' }}>
            For step-by-step setup of each option, see{' '}
            <Link to="/guides/how-to-have-books-read-aloud-on-iphone" style={linkStyle}>how to have books read aloud on iPhone</Link>. For free classics to listen to, see{' '}
            <Link to="/guides/how-to-read-standard-ebooks-on-iphone" style={linkStyle}>how to read Standard Ebooks on iPhone</Link>.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <h2 style={headingStyle}>Frequently asked questions</h2>
          {faqItems.map((item) => (
            <div key={item.q} style={{ marginBottom: 'var(--space-5)' }}>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.05rem', fontWeight: 600, marginBottom: 'var(--space-2)' }}>{item.q}</h3>
              <p style={{ ...textStyle, margin: 0 }}>{item.a}</p>
            </div>
          ))}
        </section>

        <section style={{ padding: 'var(--space-8)', background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(43,43,43,0.08)', borderRadius: '8px', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', marginBottom: 'var(--space-3)' }}>
            Read it, or hear it.
          </h2>
          <p style={{ ...textStyle, maxWidth: '52ch', margin: '0 auto var(--space-5)' }}>
            leaf reads aloud for free, with the words lighting up as you go. No account, no ads.
          </p>
          <a
            href="https://apps.apple.com/app/leaf-ebook-reader/id6758810936"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', color: 'var(--color-ink)', textDecoration: 'underline' }}
          >
            Download leaf on the App Store
          </a>
        </section>

        <p style={{ ...textStyle, fontSize: '0.9rem', marginTop: 'var(--space-8)' }}>
          <Link to="/guides" style={{ color: 'var(--color-ink)' }}>Back to all guides</Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}
