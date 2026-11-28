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
