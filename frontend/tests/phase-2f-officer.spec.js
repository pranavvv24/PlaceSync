import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const routes = [
  'dashboard', 'students', 'students/lantern-demo-student', 'students/import',
  'verification', 'companies', 'companies/company-1', 'drives',
  'drives/create', 'drives/quay-software', 'drives/quay-software/edit',
  'applications', 'recruitment', 'interviews', 'offers', 'policies',
  'analytics', 'reports', 'announcements', 'notifications', 'settings',
]
const folder = `../docs/screenshots/phase-2f/batch-3/${process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'}`
test.setTimeout(240000)

test('all 21 officer patterns render at two matched viewport/theme states', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mkdir(folder, { recursive: true })
  for (const [width, height, theme] of [[1440, 900, 'light'], [390, 844, 'dark']]) {
    await page.setViewportSize({ width, height })
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    for (const route of routes) {
      await page.goto(`/officer/${route}`)
      await expect(page.locator('#workspace-main h1')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} ${width}px`).toBeLessThanOrEqual(1)
      await page.screenshot({ path: `${folder}/${route.replaceAll('/', '-')}-${width}-${theme}.png`, animations: 'disabled' })
    }
  }
  expect(errors).toEqual([])
})

test('all officer routes reflow at five widths without document overflow', async ({ page }) => {
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const route of routes) {
      await page.goto(`/officer/${route}`)
      await expect(page.locator('#workspace-main h1')).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} ${width}px`).toBeLessThanOrEqual(1)
    }
  }
})

test('student detail binds to URL, verification and directory filters update shared records', async ({ page }) => {
  await page.goto('/officer/students/student-002')
  await expect(page.locator('#workspace-main')).toContainText('Ishan Rao')
  await expect(page.locator('#workspace-main')).not.toContainText('Mira Vale')
  await page.goto('/officer/students/unknown-id')
  await expect(page.getByText('This record is not in the current synthetic officer directory.')).toBeVisible()
  await page.goto('/officer/students')
  await page.getByLabel('Department').selectOption('Electronics')
  await page.getByLabel('Verification').selectOption('Pending')
  await expect(page.getByRole('table', { name: 'Student directory' })).toContainText('Ishan Rao')
  await expect(page.getByRole('table', { name: 'Student directory' })).not.toContainText('Nisha Sen')
  await page.getByRole('button', { name: 'Reset filters' }).click()
  await expect(page.getByRole('table', { name: 'Student directory' })).toContainText('Nisha Sen')
  await page.getByRole('button', { name: 'Verify Ishan Rao' }).click()
  await page.getByRole('navigation', { name: 'Officer navigation' }).getByRole('link', { name: 'Academic verification' }).click()
  await page.getByLabel('Status').selectOption('Verified')
  await expect(page.getByRole('table', { name: 'Academic verification queue' })).toContainText('Ishan Rao')
})

test('company details and sample report stay honest about available data', async ({ page }) => {
  await page.goto('/officer/companies/company-2')
  await expect(page.locator('#workspace-main')).toContainText('Fieldnote Studio')
  await expect(page.locator('#workspace-main')).not.toContainText('Lumen Quay')
  await page.goto('/officer/drives/create')
  await expect(page.getByRole('heading',{name:'New institutional opportunity'})).toBeVisible()
  await expect(page.getByRole('button',{name:'Publish staff drive'})).toBeVisible()
  await page.goto('/officer/reports')
  await expect(page.getByRole('table', { name: 'Sample report preview' }).getByRole('row')).toHaveCount(2)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download sample CSV' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('placesync-sample-report.csv')
  await page.goto('/officer/notifications')
  await page.getByRole('button', { name: 'Mark all as read' }).click()
  await page.getByRole('button', { name: 'Show unread only' }).click()
  await expect(page.getByText('No notifications match')).toBeVisible()
})
