# readleaf.co refresh — leaf voices

Date: 28 Nov 2026. Approved by Abe in conversation.

## Why

leaf voices shipped in 1.7.0 (20 Nov 2026) and the site doesn't mention them. The read-aloud
section, the meta description and the brand facts describe only Apple's voices. The homepage
has also grown to 11 sections, one per feature.

## Decisions

- **Positioning:** leaf stays a calm reader first, now with voices (not a voice-led page).
- **Look:** refresh, not a new direction. Keep the oatmeal paper (`#f4f1ea`), ink, Lora and
  Lexend Deca. A calmer editorial layout with fewer, larger sections. One dark band for the
  voices, in the app's Dark theme paper (`#1C1C1C`) and ink (`#E5E5E5`).
- **Build approach:** a plain editorial scroll. No sticky phone, no scroll-driven sequences.
- **Audio in the repo is fine** (Abe, 28 Nov): the hero clip and six preview clips, about 400 KB.
  They are generated output from Kokoro (Apache-2.0), not model or voice files.

## Homepage, top to bottom

### 1. Hero

- Headline: "Read it. *Or hear it.*"
- One line below: "A calm reader built for the phone, with free classics built in and natural
  voices that read along with you."
- A dark pill button: play icon, "Hear Lewis read", "0:09". Under it, in small text:
  "Kenneth Grahame, *The Wind in the Willows* · one of 19 leaf voices".
- Then the App Store badge.
- Right of the copy (below it on phones): a phone frame showing a Dark-theme leaf page with
  the passage as real HTML text:

  > "Believe me, my young friend, there is nothing—absolutely nothing—half so much worth doing
  > as simply messing about in boats."

- Pressing play plays `public/audio/lewis-wind-in-the-willows.m4a` (8.6 s, rendered with
  `bm_lewis`) and highlights the current word on the phone, like leaf's Highlight read-along
  style. Pressing again pauses. When it ends, the highlight clears and the button resets.
- Word timings live in `public/audio/lewis-wind-in-the-willows.json`
  (`[{ "word": "Believe", "start": 0.12 }, …]`, seconds). They are derived once from the
  audio's silences and syllable counts, then checked by ear. The page never computes them.
- Without JavaScript the passage still shows. The audio element is `preload="none"`.
- With `prefers-reduced-motion`, the highlight still moves (it is the demo) but nothing
  animates in or slides.

### 2. leaf voices (dark band)

- Headline: "Nineteen voices, made for long listening."
- Six voice tiles: Lewis, Heart, Emma, George, Bella, Michael. Each has the name, accent
  (American or British) and a play button. They use the app's preview clips, copied from
  `leaf/Resources/VoicePreviews/` into `public/audio/voices/`. One plays at a time; starting
  one stops any other audio on the page, the hero included.
- "All 19 in the app."
- Three facts: on your iPhone · works offline · your books are never uploaded.
- Tier line: "20 minutes free every day. Unlimited with leaf Pro. Apple's voices are always
  free." (Matches `NarrationVoiceSheet`: free readers get 20 minutes a day of leaf voices.)
- Fine print: "leaf voices read English books on iPhones with 6 GB of memory or more. Other
  books use Apple's voices." (`LeafVoice.available`: English, at least 5,000,000,000 bytes.)

### 3. The page

One section in place of four, led by "built for the phone", leaf's main difference from
other readers:

- Headline: "Built for the phone." Pages turn with a swipe up by default, the way your thumb
  already moves on a phone. Page Curl and Slide can also turn sideways, and Continuous
  scrolls (names match `ReadingFlow.displayTitle`). Never say leaf is vertical only. Show it
  rather than describe it: a phone frame where a page slides up to the next every few seconds
  (CSS, two pages of public-domain text as HTML, so it stays sharp and needs no new
  screenshots; no video). With `prefers-reduced-motion` it shows one still page.
- Then, as supporting points: pages that end on a complete thought, read-along (Line,
  Highlight, Word) and picking up where you left off.
- One current screenshot besides the vertical demo.

The page `<title>` keeps "Vertical-Swipe Book Reader for iPhone" (still true of the default,
and it is what the homepage ranks on). The meta description leads with "built for the phone"
and vertical swiping.

### 4. Your library

One section in place of four: free classics built in (Standard Ebooks and Project
Gutenberg), importing your own EPUB, PDF and Markdown, bulk import, PDFs that fit the
phone, and sync (books across devices with iCloud for free; progress, highlights, notes,
journals and shelves with leaf Pro, plus its extra themes and typefaces). One screenshot.

### 5. Built by a single reader

Abe's note, about half its current length.

### 6. Closing call to download, then the footer

## Across the site

- Extract the homepage header and footer into shared components. Guide pages use them; their
  body layout is unchanged.
- Update read-aloud wording to include leaf voices in: the homepage meta description and
  JSON-LD feature list, the brand facts page, `llms.txt` (generated from `scripts/routes.js`)
  and the "How to Have Books Read Aloud on iPhone" guide.
- PDFs can be read aloud (shipped 4 Nov 2026, `73b2526`). Remove every "not PDFs yet" claim:
  the read-aloud guide (table, leaf section, FAQ), the brand facts page and
  `brand-facts.json`.
- Remove sections and screenshots that the new structure no longer uses.

## Testing

- Playwright: the homepage renders the hero passage in the prerendered HTML; pressing
  "Hear Lewis read" starts the audio and highlights a word; starting a voice tile pauses the
  hero; existing guide tests still pass.
- Manual: 375 px and desktop widths, no horizontal scroll, reduced motion, Safari on iPhone.

## Out of scope

- New guide pages, pricing pages, a full voice gallery of all 19, and any change to guide
  body layouts.
- Publishing: pushing `main` deploys the site, so Abe approves the push separately.
