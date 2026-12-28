import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const routes = [
  'dashboard', 'drives', 'drives/quay-software', 'applications',
  'applications/app-quay-platform', 'interviews', 'offers', 'profile',
  'skills', 'resume', 'eligibility-simulator', 'skill-gap',
  'policy-simulator', 'placement-trends', 'notifications', 'settings',
]
const folder = `../docs/screenshots/phase-2f/batch-2/${process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'}`

test.setTimeout(180000)

test('all student pages render at desktop and phone sizes in both themes', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mkdir(folder, { recursive: true })
  for (const [width, height, theme] of [[1440, 900, 'light'], [390, 844, 'dark']]) {
    await page.setViewportSize({ width, height })
    if (theme === 'dark') await page.evaluate(() => localStorage.setItem('placesync.theme', 'dark'))
    for (const route of routes) {
      await page.goto(`/student/${route}`)
      if (theme === 'light' && route === routes[0]) await page.getByRole('button', { name: 'light theme' }).first().click()
      await expect(page.locator('#workspace-main h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} ${width}px`).toBeLessThanOrEqual(1)
      await page.screenshot({ path: `${folder}/${route.replaceAll('/', '-')}-${width}-${theme}.png`, animations: 'disabled' })
    }
  }
  expect(errors).toEqual([])
})

test('student screens reflow at five widths without document overflow', async ({ page }) => {
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const route of routes) {
      await page.goto(`/student/${route}`)
      await expect(page.locator('#workspace-main h1')).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} ${width}px`).toBeLessThanOrEqual(1)
    }
  }
})

test('phone discovery exposes results, URL filters and detail return', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => localStorage.setItem('placesync.theme', 'light'))
  await page.goto('/student/drives')
  const first = page.getByRole('table', { name: 'Placement drives' }).getByRole('link').first()
  await expect(first).toBeVisible()
  const top = await first.evaluate(element => element.getBoundingClientRect().top)
  expect(top).toBeLessThan(844)
  await page.getByRole('button', { name: 'More filters' }).click()
  await page.getByLabel('Company', { exact: true }).selectOption('Lumen Quay')
  await expect(page).toHaveURL(/company=Lumen/)
  await expect(page.getByRole('button', { name: /Hide filters.*active/ })).toBeVisible()
  if (process.env.PHASE2F_CAPTURE !== 'before') {
    await mkdir(folder, { recursive: true })
    await page.screenshot({ path: `${folder}/drives-filters-390-light.png`, animations: 'disabled' })
  }
  await first.click()
  await expect(page.getByRole('table', { name: 'Academic eligibility reasons' })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/company=Lumen/)
})

test('phone offer confirmation and filters remain usable with keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.goto('/student/offers')
  await page.getByRole('button', { name: 'Accept offer in demo' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Accept offer in demo' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Confirm demo action' })).toBeVisible()
  if (process.env.PHASE2F_CAPTURE !== 'before') {
    await mkdir(folder, { recursive: true })
    await page.screenshot({ path: `${folder}/offer-confirmation-390-light.png`, animations: 'disabled' })
  }
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Accept offer in demo' }).first()).toBeFocused()
})
