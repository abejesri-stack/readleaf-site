import { useEffect } from 'react'
import { setPageMeta } from './seo.js'
import SiteHeader from './components/SiteHeader.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import HeroSection from './components/home/HeroSection.jsx'
import VoicesSection from './components/home/VoicesSection.jsx'
import PageSection from './components/home/PageSection.jsx'
import LibrarySection from './components/home/LibrarySection.jsx'
import GuidesSection from './components/home/GuidesSection.jsx'
import FounderSection from './components/home/FounderSection.jsx'
import ClosingSection from './components/home/ClosingSection.jsx'
import './components/home/home.css'

const schema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'leaf: eBook Reader',
  alternateName: 'leaf',
  operatingSystem: 'iOS',
  applicationCategory: 'BookApplication',
  description:
    'An ebook reader built for the phone, with vertical-swipe reading by default. Features the LeafEngine for prose-aware page breaks, read-along, read-aloud with nineteen natural leaf voices or the voices built into iPhone, built-in Standard Ebooks and Project Gutenberg discovery, EPUB/PDF/Markdown imports, three reading modes (Slide, Page Curl, Continuous), and optional leaf Pro sync for library metadata, progress, annotations, journals, shelves, and covers.',
  offers: [
    { '@type': 'Offer', price: '0', priceCurrency: 'AUD', description: 'Free download' },
    { '@type': 'Offer', description: 'Optional leaf Pro auto-renewable subscription for sync, unlimited leaf voices, and customisation' },
  ],
  url: 'https://readleaf.co/',
  featureList: [
    'LeafEngine prose-rhythm analysis for intelligent page breaks',
    'Built-in Standard Ebooks and Project Gutenberg discovery',
    'Three reading modes: Slide, Page Curl, Continuous; vertical by default, sideways optional for Slide and Page Curl',
    'Read-along mode with Line, Highlight, and Word styles',
    'leaf voices: nineteen natural English voices that run on the iPhone, offline; 20 minutes free each day, unlimited with leaf Pro',
    'Free read-aloud narration with the voices built into iPhone: unlimited, offline, and private, with lock-screen and headphone controls',
    'Read-aloud for ebooks and PDFs',
    'Custom reading themes: design up to six of your own with leaf Pro',
    'leaf Pro sync for library metadata, progress, annotations, journals, shelves, and covers',
    'iCloud Book Vault support for large original files',
    'Zero content tracking, zero ads, zero reading streaks',
    'EPUB, PDF, and Markdown import support',
    'Bulk import: select many files, or import a whole folder including subfolders',
    'Privacy-conscious reading model with no ads, no content tracking, and optional anonymous product analytics',
    'Lora + Lexend Deca curated typography',
  ],
}

function App() {
  useEffect(() => {
    // The OG card image and og:type come from index.html.
    setPageMeta({
      title: 'leaf: eBook Reader for iPhone – Vertical Swipe & Read Aloud',
      description: 'An ebook reader built for the phone: swipe up to turn the page, or let natural leaf voices read to you, offline. Free classics from Standard Ebooks and Project Gutenberg, your own EPUB, PDF and Markdown files, and no ads.',
      ogDescription: 'Read it, or hear it. A calm ebook reader built for the phone, with natural voices that read along, free classics and your own files.',
      canonical: 'https://readleaf.co/',
    })

    let script = document.getElementById('home-sw-schema')
    if (!script) {
      script = document.createElement('script')
      script.id = 'home-sw-schema'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(schema)

    return () => {
      document.getElementById('home-sw-schema')?.remove()
    }
  }, [])

  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <VoicesSection />
        <PageSection />
        <LibrarySection />
        <FounderSection />
        <ClosingSection />
        <GuidesSection />
      </main>
      <SiteFooter />
    </>
  )
}

export default App
