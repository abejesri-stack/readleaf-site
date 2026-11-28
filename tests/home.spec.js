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
