import { test, expect } from '@playwright/test'
import { fakeAudio } from './fake-audio.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(fakeAudio)
})

test('hero shows the headline and the Willows passage', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('leaf: eBook Reader for iPhone – Vertical Swipe & Read Aloud')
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

test('voices band offers six voices and states the free allowance', async ({ page }) => {
  await page.goto('/')
  const band = page.getByTestId('voices-section')

  await expect(band.getByRole('heading', { level: 2 })).toHaveText('Nineteen voices, made for long listening.')
  await expect(band.getByRole('button', { name: /^Play / })).toHaveCount(6)
  await expect(band.getByText('20 minutes free every day.')).toBeVisible()
  await expect(band.getByText('leaf voices read English books')).toBeVisible()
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

test('the homepage sections come in order, then the footer', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Nineteen voices, made for long listening.',
    'Built for the phone.',
    'Free classics built in. Your own books too.',
    'Built by a single reader.',
    'Start reading more, starting today.',
    'Guides for reading on iPhone',
  ])
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Brand facts' })).toBeVisible()
})

test('the homepage fits a phone screen without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('the homepage links into the guides', async ({ page }) => {
  await page.goto('/')
  const guides = page.getByTestId('guides-section')

  for (const path of [
    '/guides/how-to-have-books-read-aloud-on-iphone',
    '/guides/how-to-read-standard-ebooks-on-iphone',
    '/guides/how-to-read-project-gutenberg-books-on-iphone',
    '/guides/how-to-read-epub-files-on-iphone',
    '/guides/how-to-read-pdfs-on-iphone',
    '/guides/best-vertical-scrolling-ebook-apps-iphone',
    '/guides',
  ]) {
    await expect(guides.locator(`a[href="${path}"]`)).toBeVisible()
  }
})
