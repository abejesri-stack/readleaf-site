# readleaf.co Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the readleaf.co homepage around six calm sections with a playable Lewis voice demo, share its header and footer with the guides, and correct every read-aloud claim on the site.

**Architecture:** The homepage (`src/App.jsx`, 800 lines today) becomes a thin page that sets meta tags and renders six section components from `src/components/home/`. Two small modules in `src/audio/` handle the audio: one makes sure only one clip plays at a time, the other maps the hero clip's playback time to the word being read. The header and footer move into `src/components/` and replace the hand-copied `<nav>` in every guide page.

**Tech Stack:** React 19, Vite 7, React Router 7, plain CSS (tokens in `src/index.css`), lucide-react icons, Playwright for end-to-end tests, a stdlib-only Python script for word timings.

**Spec:** `docs/superpowers/specs/2026-11-28-site-refresh-design.md`

**Rules for this repo:**
- Work on the `site-refresh` branch. Never push: pushing `main` deploys the site, and Abe approves that separately.
- Commit messages are plain sentences. No `Co-Authored-By` trailer.
- Baseline before starting: `npx playwright test` → 12 passed. `npm run lint` → 2 errors, both in `src/main.jsx` (`react-refresh/only-export-components`); they predate this work. "Lint passes" below means no errors other than those two.
- Playwright's Chromium can't decode AAC, so tests replace `HTMLMediaElement` playback with a fake (Task 3). Real sound is checked by ear in Task 13.

---

## File map

| File | Responsibility |
|------|----------------|
| `public/audio/lewis-wind-in-the-willows.m4a` | Hero clip (8.6 s, `bm_lewis`) |
| `src/audio/lewis-wind-in-the-willows.json` | Hero word timings (bundled, not fetched) |
| `public/audio/voices/*.m4a` | Six voice preview clips from the leaf app |
| `scripts/audio/word_timings.py` | Regenerates the timings JSON from a WAV |
| `src/links.js` | The App Store URL |
| `src/audio/exclusivePlayback.js` | One clip at a time |
| `src/audio/wordTimeline.js` | Playback time → word index |
| `src/components/AppStoreBadge.jsx` | Apple's badge, linked |
| `src/components/SiteHeader.jsx` | Logo, Guides, Download free |
| `src/components/SiteFooter.jsx` | Footer links and copyright |
| `src/components/PhoneFrame.jsx` | iPhone frame around a screen |
| `src/components/FeatureBadge.jsx` | Tick, label, description |
| `src/components/home/HeroSection.jsx` | Headline, Lewis player, passage |
| `src/components/home/VoicesSection.jsx` | Dark band with six voice tiles |
| `src/components/home/VerticalPageDemo.jsx` | Phone with a page sliding up |
| `src/components/home/PageSection.jsx` | "Built for the phone." |
| `src/components/home/LibrarySection.jsx` | Classics, imports, PDFs, sync |
| `src/components/home/FounderSection.jsx` | Abe's note |
| `src/components/home/ClosingSection.jsx` | Final download call |
| `src/components/home/home.css` | Homepage styles |
| `src/App.jsx` | Meta tags, JSON-LD, the six sections |
| `tests/fake-audio.js` | Fake media playback for Playwright |
| `tests/home.spec.js` | Homepage tests |
| `tests/site-chrome.spec.js` | Header and footer on guides |

---

### Task 1: Audio assets and word timings

**Files:**
- Create: `scripts/audio/word_timings.py`
- Create: `public/audio/lewis-wind-in-the-willows.m4a`
- Create: `src/audio/lewis-wind-in-the-willows.json`
- Create: `public/audio/voices/bm_lewis.m4a`, `af_heart.m4a`, `bf_emma.m4a`, `bm_george.m4a`, `af_bella.m4a`, `am_michael.m4a`

The hero clip was rendered on 28 Nov 2026 with the leaf app's own Kokoro bundle and `kokoro-say` (from `~/Developer/leaf-voice-lab-deps/kokoro-coreml` at `96c5550`). The WAV and M4A are in the session scratchpad: `/private/tmp/claude-501/-Users-abe-Developer-leaf/22045ce8-f35d-4e9c-a9dc-bd0c5b8e3b05/scratchpad/lewis-samples/`. If that folder is gone, re-render first:

```bash
SIM_BUNDLE="$HOME/Library/Developer/CoreSimulator/Devices/1463DC9B-D4ED-41F2-AF35-C90DCF7A4D24/data/Containers/Data/Application/7C673767-CD14-48CF-8878-B11326533E3A/Library/Application Support/LeafVoices/kokoro/bundle"
OUT=/private/tmp/claude-501/-Users-abe-Developer-leaf/22045ce8-f35d-4e9c-a9dc-bd0c5b8e3b05/scratchpad/lewis-samples
mkdir -p "$OUT"
(cd ~/Developer/leaf-voice-lab-deps/kokoro-coreml && xcodebuild -scheme kokoro-say -destination platform=macOS -derivedDataPath "$OUT/dd" -quiet build)
"$OUT/dd/Build/Products/Debug/kokoro-say" --bundle "$SIM_BUNDLE" --voice bm_lewis \
  --text "“Believe me, my young friend, there is nothing—absolutely nothing—half so much worth doing as simply messing about in boats.”" \
  --out "$OUT/1-wind-in-the-willows.wav"
```

- [ ] **Step 1: Add the timings script**

Create `scripts/audio/word_timings.py`:

```python
"""Estimates when each word starts in a short narrated clip.

Finds the pauses in a 16-bit mono WAV (10 ms frames quieter than a threshold
for at least MIN_GAP), matches them to the phrase breaks marked with " | " in
the passage, then spreads each phrase's words across its stretch of speech by
syllable count. Good enough for a highlight; check by ear.

Usage:
    python3 -I scripts/audio/word_timings.py clip.wav "first phrase | second phrase" > timings.json
"""
import json
import re
import struct
import sys
import wave

FRAME = 0.01
MIN_GAP = 0.15
MIN_SPAN = 0.1


def syllables(word):
    letters = re.sub(r"[^a-z]", "", word.lower())
    groups = re.findall(r"[aeiouy]+", letters)
    silent_e = letters.endswith("e") and len(groups) > 1 and not letters.endswith("le")
    return max(1, len(groups) - (1 if silent_e else 0))


def speech_spans(path):
    with wave.open(path) as clip:
        rate, data = clip.getframerate(), clip.readframes(clip.getnframes())
    samples = struct.unpack(f"<{len(data) // 2}h", data)
    step = int(rate * FRAME)
    rms = [(sum(s * s for s in samples[i:i + step]) / step) ** 0.5
           for i in range(0, len(samples) - step, step)]
    threshold = max(rms) * 0.06
    spans, start, quiet = [], None, 0
    for index, level in enumerate(rms):
        if level > threshold:
            if start is None:
                start = index
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * FRAME >= MIN_GAP:
                spans.append((start * FRAME, (index - quiet + 1) * FRAME))
                start, quiet = None, 0
    if start is not None:
        spans.append((start * FRAME, (len(rms) - quiet) * FRAME))
    return [(a, b) for a, b in spans if b - a >= MIN_SPAN]


def main(path, text):
    # "nothing—absolutely" is two words: keep the dash on the first.
    phrases = [part.replace("—", "— ").split() for part in text.split(" | ")]
    spans = speech_spans(path)
    if len(spans) != len(phrases):
        sys.exit(f"{len(spans)} speech spans but {len(phrases)} phrases: {spans}")
    words = []
    for phrase, (start, end) in zip(phrases, spans):
        weights = [syllables(word) for word in phrase]
        time = start
        for word, weight in zip(phrase, weights):
            words.append({"word": word, "start": round(time, 2)})
            time += (end - start) * weight / sum(weights)
    print(json.dumps({"duration": round(spans[-1][1], 2), "words": words}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
```

- [ ] **Step 2: Copy the audio in and generate the timings**

```bash
cd ~/Developer/readleaf-site
SAMPLES=/private/tmp/claude-501/-Users-abe-Developer-leaf/22045ce8-f35d-4e9c-a9dc-bd0c5b8e3b05/scratchpad/lewis-samples
mkdir -p public/audio/voices src/audio
afconvert -f m4af -d aac -b 48000 -c 1 "$SAMPLES/1-wind-in-the-willows.wav" public/audio/lewis-wind-in-the-willows.m4a
python3 -I scripts/audio/word_timings.py "$SAMPLES/1-wind-in-the-willows.wav" \
  "“Believe me, my young friend, | there is nothing— | absolutely nothing— | half so much worth doing | as simply messing about in boats.”" \
  > src/audio/lewis-wind-in-the-willows.json
for v in bm_lewis af_heart bf_emma bm_george af_bella am_michael; do cp ~/Developer/leaf/leaf/Resources/VoicePreviews/$v.m4a public/audio/voices/; done
du -ch public/audio | tail -1
```

Expected: about 400K in total. `src/audio/lewis-wind-in-the-willows.json` has `"duration": 7.91` and 20 words, starting:

```json
{
  "duration": 7.91,
  "words": [
    { "word": "“Believe", "start": 0.43 },
    { "word": "me,", "start": 0.86 },
```

and including `{ "word": "absolutely", "start": 3.19 }` and `{ "word": "nothing—", "start": 3.89 }`. (The script prints one key per line; the shape is what matters.)

- [ ] **Step 3: Commit**

```bash
git add scripts/audio/word_timings.py public/audio src/audio/lewis-wind-in-the-willows.json
git commit -m "Add the Lewis hero clip, its word timings and six voice previews"
```

---

### Task 2: Audio helpers

**Files:**
- Create: `src/audio/exclusivePlayback.js`
- Create: `src/audio/wordTimeline.js`

These are exercised through the homepage tests in Tasks 6 and 7 (the repo has no unit-test runner, and adding one for two small functions isn't worth it).

- [ ] **Step 1: One clip at a time**

Create `src/audio/exclusivePlayback.js`:

```js
// Every audio player on the page registers here, so starting one clip pauses
// whichever one was playing.
const players = new Set()

export function registerPlayer(audio) {
  players.add(audio)
  return () => players.delete(audio)
}

export function playExclusive(audio) {
  for (const other of players) {
    if (other !== audio) other.pause()
  }
  return audio.play()
}
```

- [ ] **Step 2: Time to word**

Create `src/audio/wordTimeline.js`:

```js
// The index of the word being spoken at `time` seconds: the last word that has
// started. -1 before the first word.
export function activeWordIndex(words, time) {
  let index = -1
  for (let i = 0; i < words.length; i += 1) {
    if (words[i].start > time) break
    index = i
  }
  return index
}
```

- [ ] **Step 3: Lint and commit**

Run: `npm run lint`
Expected: only the 2 existing `src/main.jsx` errors.

```bash
git add src/audio/exclusivePlayback.js src/audio/wordTimeline.js
git commit -m "Add helpers for one-at-a-time playback and word timing"
```

---

### Task 3: Fake audio for tests

**Files:**
- Create: `tests/fake-audio.js`

- [ ] **Step 1: Write the fake**

Create `tests/fake-audio.js`:

```js
// Playwright's Chromium can't decode AAC, so the homepage tests swap media
// playback for a fake: play() and pause() flip `paused` and fire the usual
// events, and tests set currentTime to move through a clip.
// Passed to page.addInitScript, so it must not use anything outside itself.
export function fakeAudio() {
  const proto = HTMLMediaElement.prototype
  Object.defineProperty(proto, 'paused', {
    configurable: true,
    get() { return this.fakePaused ?? true },
  })
  Object.defineProperty(proto, 'currentTime', {
    configurable: true,
    get() { return this.fakeTime ?? 0 },
    set(value) { this.fakeTime = value },
  })
  proto.play = function play() {
    this.fakePaused = false
    this.dispatchEvent(new Event('play'))
    return Promise.resolve()
  }
  proto.pause = function pause() {
    if (this.fakePaused === false) {
      this.fakePaused = true
      this.dispatchEvent(new Event('pause'))
    }
  }
  proto.load = function load() {}
}
```

- [ ] **Step 2: Commit**

```bash
git add tests/fake-audio.js
git commit -m "Add fake media playback for homepage tests"
```

---

### Task 4: Shared building blocks

**Files:**
- Create: `src/links.js`, `src/components/AppStoreBadge.jsx`, `src/components/PhoneFrame.jsx`, `src/components/FeatureBadge.jsx`
- Modify: `src/index.css` (append)

- [ ] **Step 1: App Store link and badge**

Create `src/links.js`:

```js
export const APP_STORE_URL = 'https://apps.apple.com/app/leaf-ebook-reader/id6758810936'
```

Create `src/components/AppStoreBadge.jsx`:

```jsx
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
```

- [ ] **Step 2: Phone frame and feature badge**

Create `src/components/PhoneFrame.jsx`:

```jsx
// An iPhone outline around a screen. `dark` paints the screen in leaf's Dark
// theme paper; otherwise it is Light theme paper.
export default function PhoneFrame({ width = 280, dark = false, children }) {
  return (
    <div className={dark ? 'phone-frame phone-frame--dark' : 'phone-frame'} style={{ maxWidth: `${width}px` }}>
      <div className="phone-frame__screen">
        <div className="phone-frame__island" aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}
```

Create `src/components/FeatureBadge.jsx`:

```jsx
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
```

- [ ] **Step 3: Shared styles**

Add to the `:root` block in `src/index.css`, after `--color-white`:

```css
  /* leaf's Dark theme (LeafTheme.dark in the app) */
  --color-dark-paper: #1c1c1c;
  --color-dark-ink: #e5e5e5;
  /* leaf's Light theme paper */
  --color-light-paper: #f5f5f3;
```

Append to the end of `src/index.css`:

```css
/* ── Shared components ─────────────────────────────────── */
.app-store-badge { display: inline-block; transition: opacity 0.2s ease; }
.app-store-badge:hover { opacity: 0.8; }
.app-store-badge img { display: block; }

.phone-frame {
  width: 100%;
  background: #1c1c1e;
  border-radius: 3rem;
  padding: 10px;
  filter: drop-shadow(0 30px 60px rgba(0, 0, 0, 0.2));
}
.phone-frame__screen {
  position: relative;
  aspect-ratio: 414 / 900;
  border-radius: 2.5rem;
  overflow: hidden;
  background: var(--color-light-paper);
}
.phone-frame--dark .phone-frame__screen { background: var(--color-dark-paper); }
.phone-frame__island {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  width: 72px;
  height: 22px;
  border-radius: 12px;
  background: #1c1c1e;
  z-index: 2;
}
.phone-frame__screen > img { display: block; width: 100%; height: 100%; object-fit: cover; }

.feature-badge { display: flex; gap: 0.85rem; align-items: flex-start; }
.feature-badge__tick {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  border-radius: 50%;
  color: var(--color-accent);
  background: rgba(139, 115, 85, 0.12);
  border: 1px solid rgba(139, 115, 85, 0.25);
}
.feature-badge__label {
  margin: 0 0 0.15rem;
  max-width: none;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-ink);
}
.feature-badge__desc { margin: 0; max-width: none; font-size: 0.85rem; line-height: 1.55; }
```

- [ ] **Step 4: Lint and commit**

Run: `npm run lint` → only the 2 existing errors.

```bash
git add src/links.js src/components src/index.css
git commit -m "Add shared badge, phone frame and feature badge components"
```

---

### Task 5: Shared header and footer on every page

**Files:**
- Create: `src/components/SiteHeader.jsx`, `src/components/SiteFooter.jsx`, `tests/site-chrome.spec.js`
- Modify: `src/index.css` (append), all 14 files in `src/pages/` except `WorkPage.jsx`

- [ ] **Step 1: Write the failing test**

Create `tests/site-chrome.spec.js`:

```js
import { test, expect } from '@playwright/test'

const pages = ['/guides', '/guides/how-to-read-pdfs-on-iphone', '/brand-facts']

for (const path of pages) {
  test(`${path} has the shared header and footer`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' })

    const header = page.locator('.site-header')
    await expect(header.getByRole('link', { name: 'leaf home' })).toHaveAttribute('href', '/')
    await expect(header.getByRole('link', { name: 'Download free' })).toBeVisible()

    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Brand facts' })).toHaveAttribute('href', '/brand-facts')
    await expect(footer.getByRole('link', { name: 'Privacy and terms' })).toBeVisible()
  })
}
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx playwright test tests/site-chrome.spec.js --reporter=line`
Expected: 3 failed (no `.site-header`).

- [ ] **Step 3: Write the components**

Create `src/components/SiteHeader.jsx`:

```jsx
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
```

Create `src/components/SiteFooter.jsx`:

```jsx
import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__links">
        <Link to="/guides">Guides</Link>
        <Link to="/guides/best-vertical-scrolling-ebook-apps-iphone">Vertical reading</Link>
        <Link to="/brand-facts">Brand facts</Link>
        <a href="/legal/">Privacy and terms</a>
      </div>
      <p>© {new Date().getFullYear()} leaf. Made with intent in Melbourne.</p>
    </footer>
  )
}
```

Append to `src/index.css`:

```css
/* ── Site header and footer ────────────────────────────── */
.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-4) clamp(1rem, 5vw, 5rem);
  border-bottom: 1px solid rgba(43, 43, 43, 0.07);
}
.site-header__brand { display: flex; align-items: center; gap: 0.6rem; font-family: var(--font-serif); font-size: 1.2rem; }
.site-header__brand img { border-radius: 7px; }
.site-header__links { display: flex; align-items: center; gap: var(--space-4); }
.site-header__links a {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-ink-light);
}
.site-header__links .site-header__download {
  padding: 0.4rem 1rem;
  border: 1px solid rgba(43, 43, 43, 0.15);
  border-radius: var(--radius-full);
  transition: background 0.2s ease, color 0.2s ease;
}
.site-header__links .site-header__download:hover { background: var(--color-ink); color: var(--color-oatmeal); }

.site-footer {
  padding: var(--space-8) var(--space-4);
  text-align: center;
  background: #f9f7f2;
  border-top: 1px solid rgba(43, 43, 43, 0.06);
}
.site-footer__links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3) var(--space-6);
  margin-bottom: var(--space-3);
}
.site-footer__links a {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(43, 43, 43, 0.5);
}
.site-footer p { margin: 0 auto; max-width: none; font-size: 0.82rem; color: rgba(43, 43, 43, 0.45); }
```

- [ ] **Step 4: Swap every guide's nav for the shared header, and add the footer**

The 14 pages each have one hand-written `<nav>…</nav>` near the top and end with `    </div>\n  )\n}`. Run this one-off codemod from the repo root (it stops on any page that doesn't match, so nothing is half-changed silently):

```bash
node --input-type=module <<'EOF'
import fs from 'node:fs'
const pages = fs.readdirSync('src/pages').filter((name) => name.endsWith('Page.jsx') && name !== 'WorkPage.jsx')
for (const name of pages) {
  const file = `src/pages/${name}`
  let source = fs.readFileSync(file, 'utf8')
  const nav = source.match(/\n( *)<nav[\s\S]*?<\/nav>\n/)
  if (!nav) throw new Error(`${file}: no <nav>`)
  source = source.replace(nav[0], `\n${nav[1]}<SiteHeader />\n`)
  const end = source.lastIndexOf('\n    </div>\n  )\n}')
  if (end === -1) throw new Error(`${file}: page does not end with its wrapper </div>`)
  source = `${source.slice(0, end)}\n      <SiteFooter />${source.slice(end)}`
  const seo = "import { setPageMeta } from '../seo.js'\n"
  if (!source.includes(seo)) throw new Error(`${file}: no seo import`)
  source = source.replace(seo, `${seo}import SiteHeader from '../components/SiteHeader.jsx'\nimport SiteFooter from '../components/SiteFooter.jsx'\n`)
  if (!source.includes('<Link')) source = source.replace("import { Link } from 'react-router-dom'\n", '')
  fs.writeFileSync(file, source)
  console.log(`updated ${file}`)
}
EOF
```

Expected: 14 `updated …` lines. If it throws, fix that page by hand in the same way and rerun the rest.

- [ ] **Step 5: Run the tests**

Run: `npx playwright test --reporter=line`
Expected: 15 passed (12 existing, 3 new).

Run: `npm run lint` → only the 2 existing errors.

- [ ] **Step 6: Commit**

```bash
git add src/components/SiteHeader.jsx src/components/SiteFooter.jsx src/index.css src/pages tests/site-chrome.spec.js
git commit -m "Share one header and footer across the guides and brand facts"
```

---

### Task 6: Hero with the Lewis demo

**Files:**
- Create: `src/components/home/HeroSection.jsx`, `src/components/home/home.css`, `tests/home.spec.js`
- Modify: `src/App.jsx`

- [ ] **Step 1: Write the failing tests**

Create `tests/home.spec.js`:

```js
import { test, expect } from '@playwright/test'
import { fakeAudio } from './fake-audio.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(fakeAudio)
})

test('hero shows the headline and the Willows passage', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('leaf: eBook Reader - Vertical-Swipe Book Reader for iPhone')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Read it. Or hear it.')
  await expect(page.getByText('A calm reader built for the phone')).toBeVisible()
  await expect(page.getByTestId('hero-passage')).toContainText('messing about in boats')
})

test('playing the hero lights the word being read', async ({ page }) => {
  await page.goto('/')
  const play = page.getByRole('button', { name: 'Hear Lewis read' })

  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'true')

  await page.locator('audio[data-clip="hero"]').evaluate((audio) => { audio.currentTime = 3.3 })
  await expect(page.getByTestId('hero-passage').locator('.is-active')).toHaveText('absolutely')

  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'false')
})
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `npx playwright test tests/home.spec.js --reporter=line`
Expected: 2 failed (the h1 is still "Swipe through books.").

- [ ] **Step 3: Write the hero**

Create `src/components/home/HeroSection.jsx`:

```jsx
import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import AppStoreBadge from '../AppStoreBadge.jsx'
import PhoneFrame from '../PhoneFrame.jsx'
import { playExclusive, registerPlayer } from '../../audio/exclusivePlayback.js'
import { activeWordIndex } from '../../audio/wordTimeline.js'
import timings from '../../audio/lewis-wind-in-the-willows.json'

const { words } = timings

export default function HeroSection() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [active, setActive] = useState(-1)

  useEffect(() => registerPlayer(audioRef.current), [])

  // While playing, follow the clip frame by frame: words are ~0.2 s apart,
  // finer than the 4 Hz timeupdate event.
  useEffect(() => {
    if (!playing) return undefined
    let frame
    const tick = () => {
      setActive(activeWordIndex(words, audioRef.current.currentTime))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const toggle = () => {
    const audio = audioRef.current
    if (audio.paused) playExclusive(audio).catch(() => setPlaying(false))
    else audio.pause()
  }

  const finish = () => {
    setPlaying(false)
    setActive(-1)
    audioRef.current.currentTime = 0
  }

  return (
    <section className="home-hero">
      <div className="home-hero__copy">
        <h1>Read it.{' '}<br /><em>Or hear it.</em></h1>
        <p className="home-hero__lede">
          A calm reader built for the phone, with free classics built in and natural voices that read along with you.
        </p>
        <button type="button" className="hero-play" aria-pressed={playing} onClick={toggle}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span>Hear Lewis read</span>
          <span className="hero-play__time" aria-hidden="true">0:09</span>
        </button>
        <p className="home-hero__credit">
          Kenneth Grahame, <em>The Wind in the Willows</em> · one of 19 leaf voices
        </p>
        <AppStoreBadge />
        <audio
          ref={audioRef}
          src="/audio/lewis-wind-in-the-willows.m4a"
          preload="none"
          data-clip="hero"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={finish}
        />
      </div>
      <div className="home-hero__phone">
        <PhoneFrame dark width={290}>
          <div className="hero-page">
            <p className="hero-page__chapter">I · The River Bank</p>
            <p className="hero-page__text" data-testid="hero-passage">
              {words.map((word, index) => (
                <span key={index}>
                  <span className={index === active ? 'hero-word is-active' : 'hero-word'}>{word.word}</span>{' '}
                </span>
              ))}
            </p>
          </div>
        </PhoneFrame>
      </div>
    </section>
  )
}
```

Note: on pause the highlight stays on the last word, so pressing play again resumes from there. It clears when the clip ends.

Create `src/components/home/home.css`:

```css
/* ── Homepage ──────────────────────────────────────────── */
.home-section { padding: var(--space-16) clamp(1rem, 5vw, 5rem); }
.home-section__inner { max-width: 1100px; margin: 0 auto; }
.home-section h2 { font-size: clamp(2.2rem, 4vw, 3.5rem); }
.home-split {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: var(--space-12);
  align-items: center;
}
.home-split__visual { display: flex; justify-content: center; }
.home-badges {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: var(--space-5);
  margin-top: var(--space-6);
}

/* Hero */
.home-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: var(--space-8);
  align-items: center;
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-12) clamp(1rem, 5vw, 5rem) var(--space-16);
}
.home-hero h1 {
  font-size: clamp(2.8rem, 5.5vw, 5.5rem);
  line-height: 1.05;
  letter-spacing: -0.01em;
  margin-bottom: var(--space-5);
}
.home-hero__lede { max-width: 36ch; font-size: clamp(0.95rem, 1.1vw, 1.05rem); line-height: 1.75; margin-bottom: var(--space-6); }
.hero-play {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.7rem 1.2rem 0.7rem 0.95rem;
  border: none;
  border-radius: var(--radius-full);
  background: var(--color-ink);
  color: var(--color-oatmeal);
  font-family: var(--font-sans);
  font-size: 0.95rem;
  cursor: pointer;
}
.hero-play:hover { background: #000; }
.hero-play:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }
.hero-play__time { opacity: 0.6; font-variant-numeric: tabular-nums; }
.home-hero__credit { font-size: 0.8rem; color: #8a8478; margin: var(--space-3) 0 var(--space-6); }
.home-hero__phone { display: flex; justify-content: center; }

.hero-page {
  height: 100%;
  padding: 28% 9% 0;
  color: var(--color-dark-ink);
  font-family: var(--font-serif);
}
.hero-page__chapter {
  margin: 0 0 1.2rem;
  max-width: none;
  font-family: var(--font-sans);
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #8a8a8a;
}
.hero-page__text { margin: 0; max-width: none; font-size: 1.02rem; line-height: 1.8; color: var(--color-dark-ink); }
.hero-word { border-radius: 3px; padding: 0 1px; transition: background-color 0.12s ease, color 0.12s ease; }
.hero-word.is-active { background: rgba(229, 229, 229, 0.2); color: #fff; }

@media (prefers-reduced-motion: reduce) {
  .hero-word { transition: none; }
}

@media (max-width: 768px) {
  .home-section { padding: var(--space-12) 1rem; }
  .home-hero, .home-split { grid-template-columns: 1fr; }
  .home-hero { padding: var(--space-6) 1rem var(--space-12); }
}
```

- [ ] **Step 4: Put the hero on the page**

In `src/App.jsx`:
1. Replace the imports at the top (lines 1–4) with:

```jsx
import { useEffect } from 'react'
import { motion as Motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { setPageMeta } from './seo.js'
import SiteHeader from './components/SiteHeader.jsx'
import HeroSection from './components/home/HeroSection.jsx'
import './components/home/home.css'
```

2. Replace the whole hero `<section>` (from the `HERO - split layout` comment block through its closing `</section>`, lines 131–253) with:

```jsx
      <SiteHeader />
      <HeroSection />
```

The rest of the page stays until Task 10, so `Motion`, `Link`, `AppStoreBadge` and `FeatureBadge` in `App.jsx` are still used.

- [ ] **Step 5: Run the tests**

Run: `npx playwright test --reporter=line`
Expected: 17 passed.

- [ ] **Step 6: Commit**

```bash
git add src/components/home/HeroSection.jsx src/components/home/home.css src/App.jsx tests/home.spec.js
git commit -m "Open the homepage with Lewis reading The Wind in the Willows"
```

---

### Task 7: leaf voices band

**Files:**
- Create: `src/components/home/VoicesSection.jsx`
- Modify: `src/components/home/home.css` (append), `src/App.jsx`, `tests/home.spec.js` (append)

- [ ] **Step 1: Write the failing tests**

Append to `tests/home.spec.js`:

```js
test('voices band offers six voices and states the free allowance', async ({ page }) => {
  await page.goto('/')
  const band = page.getByTestId('voices-section')

  await expect(band.getByRole('heading', { level: 2 })).toHaveText('Nineteen voices, made for long listening.')
  await expect(band.getByRole('button', { name: /^Play / })).toHaveCount(6)
  await expect(band.getByText('20 minutes free every day.')).toBeVisible()
  await expect(band.getByText("leaf voices read English books")).toBeVisible()
})

test('starting a voice pauses the hero', async ({ page }) => {
  await page.goto('/')
  const hero = page.getByRole('button', { name: 'Hear Lewis read' })
  const emma = page.getByRole('button', { name: 'Play Emma' })

  await hero.click()
  await expect(hero).toHaveAttribute('aria-pressed', 'true')
  await emma.click()
  await expect(emma).toHaveAttribute('aria-pressed', 'true')
  await expect(hero).toHaveAttribute('aria-pressed', 'false')
})
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `npx playwright test tests/home.spec.js --reporter=line`
Expected: 2 failed, 2 passed.

- [ ] **Step 3: Write the band**

Create `src/components/home/VoicesSection.jsx`:

```jsx
import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { playExclusive, registerPlayer } from '../../audio/exclusivePlayback.js'

// Clips are the app's own voice previews (leaf/Resources/VoicePreviews).
const VOICES = [
  { id: 'bm_lewis', name: 'Lewis', accent: 'British' },
  { id: 'af_heart', name: 'Heart', accent: 'American' },
  { id: 'bf_emma', name: 'Emma', accent: 'British' },
  { id: 'bm_george', name: 'George', accent: 'British' },
  { id: 'af_bella', name: 'Bella', accent: 'American' },
  { id: 'am_michael', name: 'Michael', accent: 'American' },
]

function VoiceTile({ voice }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => registerPlayer(audioRef.current), [])

  const toggle = () => {
    const audio = audioRef.current
    if (audio.paused) playExclusive(audio).catch(() => setPlaying(false))
    else audio.pause()
  }

  return (
    <div className="voice-tile">
      <button
        type="button"
        className="voice-tile__play"
        aria-label={`Play ${voice.name}`}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
      <div>
        <p className="voice-tile__name">{voice.name}</p>
        <p className="voice-tile__accent">{voice.accent}</p>
      </div>
      <audio
        ref={audioRef}
        src={`/audio/voices/${voice.id}.m4a`}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); audioRef.current.currentTime = 0 }}
      />
    </div>
  )
}

export default function VoicesSection() {
  return (
    <section className="home-section voices-band" data-testid="voices-section">
      <div className="home-section__inner">
        <p className="home-eyebrow">leaf voices</p>
        <h2>Nineteen voices, made for long listening.</h2>
        <p className="voices-band__lede">
          Natural voices that read your book aloud while the words light up on the page. Press play to hear a few.
        </p>
        <div className="voices-band__grid">
          {VOICES.map((voice) => <VoiceTile key={voice.id} voice={voice} />)}
        </div>
        <p className="voices-band__more">All 19 in the app.</p>
        <ul className="voices-band__facts">
          <li>Runs on your iPhone</li>
          <li>Works offline</li>
          <li>Your books are never uploaded</li>
        </ul>
        <p className="voices-band__tier">
          20 minutes free every day. Unlimited with leaf Pro. Apple&rsquo;s voices are always free.
        </p>
        <p className="voices-band__fine">
          leaf voices read English books on iPhones with 6 GB of memory or more. Other books use Apple&rsquo;s voices.
        </p>
      </div>
    </section>
  )
}
```

Append to `src/components/home/home.css`:

```css
/* Shared eyebrow label */
.home-eyebrow {
  margin-bottom: var(--space-3);
  max-width: none;
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-accent);
}

/* Voices band: leaf's Dark theme */
.voices-band { background: var(--color-dark-paper); color: var(--color-dark-ink); }
.voices-band h2 { color: #fff; }
.voices-band .home-eyebrow { color: #b9a582; }
.voices-band p { color: rgba(229, 229, 229, 0.75); }
.voices-band__lede { max-width: 52ch; }
.voices-band__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));
  gap: var(--space-3);
  margin: var(--space-8) 0 var(--space-3);
}
.voice-tile {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid rgba(229, 229, 229, 0.14);
  border-radius: var(--radius-lg);
}
.voice-tile__play {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: var(--color-dark-ink);
  color: var(--color-dark-paper);
  cursor: pointer;
}
.voice-tile__play[aria-pressed='true'] { background: #fff; }
.voice-tile__play:focus-visible { outline: 2px solid #b9a582; outline-offset: 3px; }
.voices-band .voice-tile__name { margin: 0; color: #fff; font-family: var(--font-serif); font-size: 1.15rem; }
.voices-band .voice-tile__accent { margin: 0; font-size: 0.8rem; }
.voices-band__more { font-size: 0.9rem; }
.voices-band__facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-6);
  margin: var(--space-6) 0;
  padding: 0;
  list-style: none;
  color: var(--color-dark-ink);
}
.voices-band__facts li::before { content: '· '; color: #b9a582; }
.voices-band .voices-band__tier { color: #fff; font-size: 1.05rem; }
.voices-band .voices-band__fine { font-size: 0.8rem; color: rgba(229, 229, 229, 0.55); }
```

- [ ] **Step 4: Put the band on the page**

In `src/App.jsx`, add `import VoicesSection from './components/home/VoicesSection.jsx'` after the `HeroSection` import, and render `<VoicesSection />` right after `<HeroSection />`.

- [ ] **Step 5: Run the tests**

Run: `npx playwright test --reporter=line`
Expected: 19 passed.

- [ ] **Step 6: Commit**

```bash
git add src/components/home/VoicesSection.jsx src/components/home/home.css src/App.jsx tests/home.spec.js
git commit -m "Add the leaf voices band with six playable voices"
```

---

### Task 8: "Built for the phone." section

**Files:**
- Create: `src/components/home/VerticalPageDemo.jsx`, `src/components/home/PageSection.jsx`
- Modify: `src/components/home/home.css` (append), `src/App.jsx`, `tests/home.spec.js` (append)

- [ ] **Step 1: Write the failing tests**

Append to `tests/home.spec.js`:

```js
test('page section says built for the phone without claiming vertical only', async ({ page }) => {
  await page.goto('/')
  const section = page.getByTestId('page-section')

  await expect(section.getByRole('heading', { level: 2 })).toHaveText('Built for the phone.')
  for (const flow of ['Page Curl', 'Slide', 'Continuous']) {
    await expect(section.getByText(flow, { exact: true })).toBeVisible()
  }
  await expect(page.locator('body')).not.toContainText(/vertical only|vertical-only/i)
})

test('the sliding page holds still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const track = page.locator('.vertical-demo__track')
  await expect(track).toHaveCSS('animation-name', 'none')
})
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `npx playwright test tests/home.spec.js --reporter=line`
Expected: 2 failed, 4 passed.

- [ ] **Step 3: Write the demo and the section**

Create `src/components/home/VerticalPageDemo.jsx`. The text is the opening of *The Wind in the Willows* (public domain). The third page repeats the first so the loop is seamless:

```jsx
import PhoneFrame from '../PhoneFrame.jsx'

const PAGES = [
  'The Mole had been working very hard all the morning, spring-cleaning his little home. First with brooms, then with dusters; then on ladders and steps and chairs, with a brush and a pail of whitewash; till he had dust in his throat and eyes, and splashes of whitewash all over his black fur, and an aching back and weary arms.',
  'Spring was moving in the air above and in the earth below and around him, penetrating even his dark and lowly little house with its spirit of divine discontent and longing.',
]

export default function VerticalPageDemo() {
  return (
    <PhoneFrame width={270}>
      <div className="vertical-demo" role="img" aria-label="A leaf page sliding up to the next one">
        <div className="vertical-demo__track">
          {[...PAGES, PAGES[0]].map((text, index) => (
            <div className="vertical-demo__page" key={index} aria-hidden="true">
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </PhoneFrame>
  )
}
```

Create `src/components/home/PageSection.jsx`:

```jsx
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
```

Append to `src/components/home/home.css`:

```css
/* Page section */
.flow-list { margin: var(--space-6) 0 0; padding: 0; list-style: none; }
.flow-list li {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr);
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-top: 1px solid rgba(43, 43, 43, 0.08);
}
.flow-list__name { font-family: var(--font-serif); font-size: 1.15rem; color: var(--color-ink); }
.flow-list__desc { font-size: 0.95rem; color: var(--color-ink-light); }

/* A page slides up to the next every 4 s, with the app's settle curve.
   Page 3 repeats page 1, so jumping back to the start is invisible. */
.vertical-demo { height: 100%; overflow: hidden; }
.vertical-demo__track { height: 300%; animation: vertical-demo 12s infinite; }
.vertical-demo__page { height: calc(100% / 3); padding: 26% 9% 0; }
.vertical-demo__page p {
  margin: 0;
  max-width: none;
  font-family: var(--font-serif);
  font-size: 0.98rem;
  line-height: 1.8;
  color: var(--color-ink);
}
@keyframes vertical-demo {
  0%, 30% { transform: translateY(0); animation-timing-function: cubic-bezier(0.30, 0.85, 0.55, 1.0); }
  36%, 63% { transform: translateY(-33.3333%); animation-timing-function: cubic-bezier(0.30, 0.85, 0.55, 1.0); }
  69%, 100% { transform: translateY(-66.6667%); }
}
@media (prefers-reduced-motion: reduce) {
  .vertical-demo__track { animation: none; }
}
@media (max-width: 480px) {
  .flow-list li { grid-template-columns: 1fr; gap: 0; }
}
```

- [ ] **Step 4: Put the section on the page**

In `src/App.jsx`, add `import PageSection from './components/home/PageSection.jsx'` and render `<PageSection />` after `<VoicesSection />`.

- [ ] **Step 5: Run the tests**

Run: `npx playwright test --reporter=line`
Expected: 21 passed. (The old "Three Ways to Read" section is still lower on the page until Task 10; that's fine, it doesn't say "vertical only".)

- [ ] **Step 6: Commit**

```bash
git add src/components/home/VerticalPageDemo.jsx src/components/home/PageSection.jsx src/components/home/home.css src/App.jsx tests/home.spec.js
git commit -m "Add the built-for-the-phone section with a sliding page"
```

---

### Task 9: Library, founder and closing sections

**Files:**
- Create: `src/components/home/LibrarySection.jsx`, `src/components/home/FounderSection.jsx`, `src/components/home/ClosingSection.jsx`
- Modify: `src/components/home/home.css` (append), `tests/home.spec.js` (append)

- [ ] **Step 1: Write the failing test**

Append to `tests/home.spec.js`:

```js
test('the homepage has six sections in order, then the footer', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Nineteen voices, made for long listening.',
    'Built for the phone.',
    'Free classics built in. Your own books too.',
    'Built by a single reader.',
    'Start reading more, starting today.',
  ])
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Brand facts' })).toBeVisible()
})

test('the homepage fits a phone screen without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx playwright test tests/home.spec.js --reporter=line`
Expected: the six-sections test fails (old headings are still on the page). The phone-width test may pass or fail; either is fine at this point.

- [ ] **Step 3: Write the sections**

Create `src/components/home/LibrarySection.jsx`:

```jsx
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
```

Create `src/components/home/FounderSection.jsx`:

```jsx
export default function FounderSection() {
  return (
    <section className="home-section">
      <div className="founder-note">
        <h2>Built by a single reader.</h2>
        <p>
          leaf was not engineered in a boardroom. It was crafted by hand, born out of a personal frustration with
          the noise and friction of modern digital reading.
        </p>
        <p>I wanted a space that revered the written word, for those who seek depth over distraction.</p>
        <p className="founder-note__sign">From the developer</p>
      </div>
    </section>
  )
}
```

Create `src/components/home/ClosingSection.jsx`:

```jsx
import AppStoreBadge from '../AppStoreBadge.jsx'

export default function ClosingSection() {
  return (
    <section id="download" className="home-section home-closing">
      <h2>Start reading more,{' '}<br />starting today.</h2>
      <p>Free on the App Store, with read-aloud included. leaf Pro is optional. No ads.</p>
      <AppStoreBadge />
    </section>
  )
}
```

Append to `src/components/home/home.css`:

```css
/* Library */
.home-section--tint { background: rgba(255, 255, 255, 0.4); }
.home-split--reverse { grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); }

/* Founder */
.founder-note {
  max-width: 600px;
  margin: 0 auto;
  padding-left: var(--space-8);
  border-left: 2px solid rgba(139, 115, 85, 0.3);
}
.founder-note h2 { font-size: clamp(1.8rem, 3vw, 2.4rem); }
.founder-note p { font-family: var(--font-serif); font-style: italic; }
.founder-note .founder-note__sign {
  margin-top: var(--space-5);
  font-family: var(--font-sans);
  font-style: normal;
  font-size: 0.8rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-ink);
}

/* Closing */
.home-closing { text-align: center; }
.home-closing h2 { font-size: clamp(2.5rem, 5vw, 4rem); }
.home-closing p { margin: var(--space-5) auto var(--space-8); max-width: 40ch; }

@media (max-width: 768px) {
  .home-split--reverse { grid-template-columns: 1fr; }
  .home-split--reverse .home-split__visual { order: 1; }
  .founder-note { padding-left: var(--space-5); }
}
```

These sections are wired into the page in Task 10, together with removing the old ones.

- [ ] **Step 4: Commit**

```bash
git add src/components/home/LibrarySection.jsx src/components/home/FounderSection.jsx src/components/home/ClosingSection.jsx src/components/home/home.css tests/home.spec.js
git commit -m "Add the library, founder and closing sections"
```

---

### Task 10: Assemble the new homepage

**Files:**
- Modify: `src/App.jsx` (rewrite)

- [ ] **Step 1: Replace `src/App.jsx`**

The page keeps its title (Abe, 28 Nov), gets a new description, and its JSON-LD gains the leaf voices facts. Replace the whole file with:

```jsx
import { useEffect } from 'react'
import { setPageMeta } from './seo.js'
import SiteHeader from './components/SiteHeader.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import HeroSection from './components/home/HeroSection.jsx'
import VoicesSection from './components/home/VoicesSection.jsx'
import PageSection from './components/home/PageSection.jsx'
import LibrarySection from './components/home/LibrarySection.jsx'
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
      title: 'leaf: eBook Reader - Vertical-Swipe Book Reader for iPhone',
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
      </main>
      <SiteFooter />
    </>
  )
}

export default App
```

- [ ] **Step 2: Run the tests and lint**

Run: `npx playwright test --reporter=line`
Expected: 23 passed.

If the phone-width test fails, find the wide element with
`await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > window.innerWidth).map((e) => e.className))`
in a scratch test, fix its CSS (usually a missing `minmax(0, 1fr)` or a fixed width), and rerun.

Run: `npm run lint` → only the 2 existing errors.

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "Rebuild the homepage from six sections"
```

---

### Task 11: Correct read-aloud claims across the site

**Files:**
- Modify: `public/.well-known/brand-facts.json:83`, `src/pages/BrandFactsPage.jsx:84,130,154,201`, `src/pages/HowToHaveBooksReadAloudIphonePage.jsx:52-55,81-83,93,341-344`

Facts to state (from the leaf app, 28 Nov 2026): 19 leaf voices; English books only; iPhones with 6 GB of memory or more; 20 minutes a day free, unlimited with leaf Pro; on device and offline. Apple's voices stay free and unlimited. PDFs can be read aloud (shipped 4 Nov, `73b2526`).

- [ ] **Step 1: `public/.well-known/brand-facts.json`**

Replace line 83:

```json
    "Read aloud: free, unlimited narration with the voices built into iPhone. Runs on the device, works offline, never uploads books, and keeps reading with the screen locked (lock-screen and headphone controls, 15-second skip back). Ebooks only, not PDFs.",
```

with:

```json
    "Read aloud: free, unlimited narration with the voices built into iPhone. Runs on the device, works offline, never uploads books, and keeps reading with the screen locked (lock-screen and headphone controls, 15-second skip back). Works with ebooks and PDFs.",
    "leaf voices: nineteen natural English voices that run on the iPhone and work offline. 20 minutes free each day, unlimited with leaf Pro. Need an iPhone with 6 GB of memory or more; other books and devices use Apple's voices.",
```

- [ ] **Step 2: `src/pages/BrandFactsPage.jsx`**

After line 84 (`'Free read-aloud narration with the voices built into iPhone: …controls',`) add:

```js
    'leaf voices: nineteen natural English voices that run on the iPhone, offline; 20 minutes free each day, unlimited with leaf Pro',
```

Replace the answer text on line 130 with:

```js
        text: "Yes. Turn on the voice in read-along and leaf reads the page aloud while the current line stays highlighted, in ebooks and PDFs. For English books it offers nineteen natural leaf voices that run on the iPhone and work offline: 20 minutes free each day, unlimited with leaf Pro, on iPhones with 6 GB of memory or more. The voices built into iPhone are always free and unlimited. Either way your books are never uploaded, and narration keeps going with the screen locked, with pause, play, and skip back 15 seconds from the lock screen or headphones.",
```

Replace the answer text on line 154 with:

```js
        text: 'leaf is free to download on the iOS App Store, and read-along and read-aloud narration with the voices built into iPhone are free. leaf voices are free for 20 minutes each day. leaf Pro is an optional auto-renewable subscription for unlimited leaf voices, cross-device sync, extra themes and typefaces, and custom themes. leaf has no advertisements.',
```

Replace line 201 with:

```js
    { label: 'Read Aloud', value: 'Nineteen natural leaf voices (English, 20 minutes free a day, unlimited with leaf Pro) or the voices built into iPhone (free, unlimited); offline; ebooks and PDFs; lock-screen and headphone controls' },
```

- [ ] **Step 3: `src/pages/HowToHaveBooksReadAloudIphonePage.jsx`**

Replace lines 52–55 (the leaf row in the comparison data):

```js
    cost: 'Free with Apple voices; leaf voices 20 min a day free, unlimited with leaf Pro',
    voices: 'Nineteen leaf voices or Apple\'s voices, on your iPhone',
    bestFor: 'Ebooks, PDFs and free classics, read aloud while each line lights up as you follow.',
    limit: 'leaf voices read English books on iPhones with 6 GB of memory or more; no cloud voices.',
```

Replace the PDF FAQ answer (line 82):

```js
    a: 'Yes. leaf reads PDFs aloud as well as EPUB and Markdown books and the free classics in its Explore tab, following the column you are reading.',
```

Change line 93 to `  dateModified: '2026-11-28',`.

Replace the two paragraphs at lines 340–345 with:

```jsx
            <p style={{ ...textStyle, marginBottom: 'var(--space-3)' }}>
              For English books it offers nineteen natural leaf voices that run on your iPhone and work offline. They are free for 20 minutes a day and unlimited with leaf Pro, on iPhones with 6 GB of memory or more. The voices built into iPhone are always free and unlimited, and the Enhanced and Premium voices above make a real difference. Either way your books are never uploaded, and it keeps reading with the screen locked, with pause, play, and skip back on the lock screen and your headphones.
            </p>
            <p style={textStyle}>
              It reads EPUB, Markdown and PDF files and the 70,000+ free classics in its Explore tab. Its voices run on the phone rather than in the cloud.
            </p>
```

- [ ] **Step 4: Check nothing still says otherwise**

Run: `grep -rn -i "not pdfs\|pdfs aloud yet\|not read pdfs" src public/.well-known`
Expected: no output.

Run: `npx playwright test --reporter=line` → 23 passed. `npm run lint` → only the 2 existing errors.

- [ ] **Step 5: Commit**

```bash
git add public/.well-known/brand-facts.json src/pages/BrandFactsPage.jsx src/pages/HowToHaveBooksReadAloudIphonePage.jsx
git commit -m "Describe leaf voices and PDF read-aloud in the brand facts and read-aloud guide"
```

---

### Task 12: Remove screenshots nothing uses

**Files:**
- Delete: whichever files in `public/screenshots/` the check below lists

- [ ] **Step 1: Find unused screenshots**

```bash
for f in public/screenshots/*; do n=$(basename "$f"); grep -rq "$n" src index.html public/.well-known scripts || echo "unused: $n"; done
```

Expected: a short list (likely `screenshot-cover-new.png`, `screenshot-pageturn-new.png` and `leaf_slide.png`; the exact list is whatever the command prints).

- [ ] **Step 2: Delete them and confirm the build still works**

```bash
git rm public/screenshots/<each unused file>
npm run build
```

Expected: the build ends with one `Prerendered …` line per route and no "Prerender found problems". Then check the hero text made it into the static HTML:

```bash
grep -c "messing about in boats" dist/index.html
```

Expected: `1` or more.

- [ ] **Step 3: Commit**

```bash
git commit -m "Remove screenshots the new homepage no longer uses"
```

---

### Task 13: Check it by eye and ear

No code. Use the built-in browser on the dev server (`npm run dev`, http://127.0.0.1:5173).

- [ ] **Step 1: Desktop (1280 wide)** — hero, voices band, page section, library, founder, closing, footer all in order; the sliding page loops smoothly with no jump.
- [ ] **Step 2: Phone (375 wide)** — 16 px side margins, no sideways scroll, hero copy above the phone, every button reachable.
- [ ] **Step 3: Reduced motion** — the sliding page is still; the hero highlight still follows the words.
- [ ] **Step 4: A guide page** — `/guides/how-to-read-pdfs-on-iphone` shows the new header and footer, body unchanged.
- [ ] **Step 5: Ask Abe to listen** — the hero highlight should land on each word as Lewis says it (especially "absolutely" and "messing"), and each voice tile should play its preview. If a word is visibly early or late, edit its `start` in `src/audio/lewis-wind-in-the-willows.json` and commit "Nudge the hero word timings".
- [ ] **Step 6: Stop.** Report to Abe with screenshots. Do not merge to `main` or push until Abe says so: pushing `main` publishes the site.
