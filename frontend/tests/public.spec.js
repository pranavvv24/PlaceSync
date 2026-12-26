import { test, expect } from '@playwright/test'
import { mkdir, readdir, readFile } from 'node:fs/promises'

const captures = '../docs/screenshots/phase-2b'
test.beforeAll(() => mkdir(captures, { recursive: true }))

test('desktop destinations, CTA, FAQ keyboard, contact, legal and missing page', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Platform', exact: true })
  for (const label of ['Features', 'How it works', 'For students', 'For institutions', 'For recruiters']) {
    await nav.getByRole('link', { name: label }).click()
    const section = page.locator(new URL(page.url()).hash)
    await expect(section).toBeFocused()
  }
  await page.locator('#recruiters a').click()
  await expect(page.getByRole('radio', { name: 'Recruiter' })).toBeChecked()
  await page.goBack()
  await page.getByText('Does PlaceSync guarantee placements?', { exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('No. Skill coverage', { exact: false })).toBeVisible()
  await page.getByRole('link', { name: 'See how it works' }).click()
  await expect(page.locator('#how-it-works')).toBeFocused()
  await page.getByRole('main').getByRole('link', { name: 'Get started' }).click()
  await expect(page).toHaveURL(/\/register$/)
  await page.goto('/unknown-address')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Return home' }).click()
  for (const title of ['Provisional privacy policy', 'Provisional terms']) {
    await page.getByRole('link', { name: title }).click()
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
  }
  await page.getByRole('link', { name: 'Contact', exact: true }).click()
  await page.getByLabel('Email address').fill('visitor@example.test')
  await page.getByLabel('Your inquiry').fill('Fictional institutional inquiry')
  await page.getByRole('button', { name: 'Check inquiry draft' }).click()
  await expect(page.getByRole('status')).toContainText('Nothing was sent or saved')
})

test('mobile navigation, theme persistence and focus restoration', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/terms')
  const opener = page.getByRole('button', { name: 'Open navigation' })
  await opener.click()
  await page.getByRole('button', { name: 'dark theme' }).click()
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await opener.click()
  await page.getByRole('dialog').getByRole('link', { name: 'For students' }).click()
  await expect(page.locator('#students')).toBeFocused()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

const routes = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email', '/accept-invitation', '/contact', '/terms', '/privacy', '/missing']
for (const width of [375, 390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`public and account pages ${width}px ${theme}`, async ({ page }) => {
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', msg => { if (['error', 'warning'].includes(msg.type())) errors.push(msg.text()) })
      await page.setViewportSize({ width, height: width < 768 ? 844 : 960 })
      await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
      for (const path of routes) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await page.evaluate(() => document.fonts.ready)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true)
        if (page.url().includes('/login')) {
          const brand = await page.getByRole('link', { name: 'PlaceSync home' }).boundingBox()
          const theme = await page.getByRole('group', { name: 'Appearance' }).boundingBox()
          expect(brand.x + brand.width).toBeLessThanOrEqual(theme.x)
        }
        if ((width === 390 && theme === 'dark' || width === 1440 && theme === 'light') && routes.indexOf(path) < 7) {
          await page.screenshot({ path: `${captures}/${path.slice(1) || 'landing'}-${width}-${theme}.png`, fullPage: true, animations: 'disabled' })
        }
      }
      expect(errors).toEqual([])
    })
  }
}

test('production ships public and auth pages without Phase 2A records', async ({ page }) => {
  for (const path of routes.slice(0, 7)) {
    await page.goto(`http://localhost:4173${path}`)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('h1')).not.toHaveText('Page not found')
  }
  for (const file of await readdir('dist/assets')) {
    if (file.endsWith('.js')) expect(await readFile(`dist/assets/${file}`, 'utf8')).not.toMatch(/Meridian Systems|Aanya Shah|DesignShowcasePage|StudentPreviewPage/)
  }
})
