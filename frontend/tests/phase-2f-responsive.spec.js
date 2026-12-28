import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const stage = process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'
const gallery = `../docs/screenshots/phase-2f/batch-6/${stage}`
const routes = [
  ['landing', '/'], ['login', '/login'], ['register', '/register'],
  ['forgot-password', '/forgot-password'], ['reset-password', '/reset-password'],
  ['verify-email', '/verify-email'], ['accept-invitation', '/accept-invitation'],
  ['contact', '/contact'], ['design-system', '/design-system'], ['preview-student', '/preview/student'],
  ['student-dashboard', '/student/dashboard'], ['student-drives', '/student/drives'],
  ['student-applications', '/student/applications'], ['student-profile', '/student/profile'],
  ['student-resume', '/student/resume'], ['student-eligibility', '/student/eligibility-simulator'],
  ['student-trends', '/student/placement-trends'], ['officer-dashboard', '/officer/dashboard'],
  ['officer-students', '/officer/students'], ['officer-verification', '/officer/verification'],
  ['officer-import', '/officer/students/import'], ['officer-pipeline', '/officer/recruitment'],
  ['officer-interviews', '/officer/interviews'], ['recruiter-dashboard', '/recruiter/dashboard'],
  ['recruiter-applicants', '/recruiter/applicants'], ['recruiter-pipeline', '/recruiter/pipeline'],
  ['recruiter-interviews', '/recruiter/interviews'], ['recruiter-drives-create', '/recruiter/drives/create'],
  ['recruiter-reports', '/recruiter/reports'],
]
const sizes = [
  [320, 720, 'dark'], [375, 812, 'light'], [390, 844, 'dark'],
  [430, 932, 'light'], [667, 375, 'dark'], [768, 1024, 'light'],
  [1024, 768, 'dark'], [1280, 800, 'light'], [1440, 900, 'dark'],
  [1920, 1080, 'light'],
]
const capture = new Set(['landing', 'login', 'register', 'student-dashboard', 'student-drives',
  'student-profile', 'student-resume', 'student-eligibility', 'student-trends',
  'officer-dashboard', 'officer-students', 'officer-import', 'officer-pipeline',
  'recruiter-dashboard', 'recruiter-applicants', 'recruiter-pipeline',
  'recruiter-interviews', 'recruiter-drives-create', 'recruiter-reports'])

test.setTimeout(420000)
test('representative routes reflow at ten viewport sizes including mobile landscape', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  const failures = []
  page.on('pageerror', error => failures.push(`page error: ${error.message}`))
  for (const [width, height, theme] of sizes) {
    await page.setViewportSize({ width, height })
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    for (const [name, path] of routes) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      if (overflow > 1) failures.push(`${name} at ${width}×${height}: ${overflow}px document overflow`)
      if (capture.has(name) && ([320, 768, 1920].includes(width) || width === 667)) {
        await page.screenshot({ path: `${gallery}/${name}-${width}x${height}-${theme}.png`, animations: 'disabled' })
      }
    }
  }
  expect(failures).toEqual([])
})

test('small-phone header, directory results and chart remain in reach', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  await page.setViewportSize({ width: 320, height: 720 })
  await page.addInitScript(() => localStorage.setItem('placesync.theme', 'dark'))
  await page.goto('/')
  await page.screenshot({ path: `${gallery}/landing-header-320-dark.png`, animations: 'disabled' })
  const brand = await page.getByRole('link', { name: 'PlaceSync home' }).first().locator('span').first().boundingBox()
  const cta = await page.getByRole('banner').getByRole('link', { name: 'Get started' }).boundingBox()
  expect(brand.x + brand.width + 8, 'public logo must not visually touch header action').toBeLessThanOrEqual(cta.x)
  await page.goto('/officer/students')
  const table = page.getByRole('table', { name: 'Student directory' })
  await expect(page.getByRole('button', { name: 'Show filters' })).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByText('Scroll horizontally to see all columns.').first()).toBeVisible()
  const firstRow = await table.getByRole('link', { name: 'Mira Vale' }).boundingBox()
  expect(firstRow.y + firstRow.height, 'first directory name should fit in the initial phone viewport').toBeLessThanOrEqual(720)
  const tableRegion = page.locator('.table-scroll').filter({ has: table })
  expect(await tableRegion.evaluate(el => el.scrollWidth - el.clientWidth)).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Show filters' }).click()
  await page.screenshot({ path: `${gallery}/officer-students-filters-320-dark.png`, animations: 'disabled' })
  await page.getByLabel('Department').selectOption('Electronics')
  await expect(page.getByRole('button', { name: /Hide filters.*1 active/ })).toBeVisible()
  await page.getByRole('button', { name: /Hide filters/ }).click()
  await expect(tableRegion).toContainText('Ishan Rao')
  await expect(page.locator('#workspace-main p[aria-live="polite"]').first()).toContainText('Electronics')
  await table.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${gallery}/officer-students-table-320-dark.png`, animations: 'disabled' })
  await expect(table.getByRole('link', { name: 'Ishan Rao' })).toBeVisible()
  await page.goto('/student/placement-trends')
  await page.locator('.recharts-responsive-container').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${gallery}/student-chart-320-dark.png`, animations: 'disabled' })
  await expect(page.getByRole('table', { name: 'Annual synthetic placement statistics' })).toBeVisible()
})

test('collapsed sidebar and mobile table scroll keep navigation and row actions', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto('/recruiter/applicants')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
  await expect(page.locator('.desktop-sidebar')).toHaveCSS('width', '76px')
  const sidebar = await page.locator('.desktop-sidebar').boundingBox()
  const content = await page.locator('.workspace-body').boundingBox()
  expect(sidebar.width).toBe(76)
  expect(content.x).toBe(76)
  await page.screenshot({ path: `${gallery}/recruiter-sidebar-collapsed-1024.png`, animations: 'disabled' })
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/officer/students')
  const region = page.locator('.table-scroll').filter({ has: page.getByRole('table', { name: 'Student directory' }) })
  await region.focus()
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight')
  await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(100)
  await expect(page.getByRole('table', { name: 'Student directory' }).getByRole('button', { name: 'Verify Ishan Rao' })).toBeVisible()
  await page.screenshot({ path: `${gallery}/officer-students-table-end-320.png`, animations: 'disabled' })
})

test('short mobile viewport keeps drawers and offer confirmation operable', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  await page.setViewportSize({ width: 320, height: 480 })
  await page.goto('/officer/dashboard')
  const opener = page.getByRole('button', { name: 'Open navigation' })
  await opener.click()
  const drawer = page.getByRole('dialog', { name: 'PlaceSync navigation' })
  await expect(drawer).toBeVisible()
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden')
  await drawer.getByRole('link', { name: 'Settings' }).scrollIntoViewIfNeeded()
  await drawer.getByRole('button', { name: 'system theme' }).scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${gallery}/officer-drawer-320x480.png`, animations: 'disabled' })
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  await page.goto('/student/offers')
  await page.getByRole('button', { name: 'Accept offer in demo' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Accept offer in demo' })
  await expect(dialog.getByRole('button', { name: 'Confirm demo action' })).toBeVisible()
  const bounds = await dialog.boundingBox()
  expect(bounds.y).toBeGreaterThanOrEqual(0)
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(480)
  await page.screenshot({ path: `${gallery}/student-offer-dialog-320x480.png`, animations: 'disabled' })
  await dialog.getByRole('button', { name: 'Confirm demo action' }).scrollIntoViewIfNeeded()
  await expect(dialog.getByRole('heading', { name: 'Accept offer in demo' })).toBeVisible()
  await page.screenshot({ path: `${gallery}/student-offer-dialog-actions-320x480.png`, animations: 'disabled' })
  const confirm = await dialog.getByRole('button', { name: 'Confirm demo action' }).boundingBox()
  expect(confirm.y).toBeGreaterThanOrEqual(bounds.y)
  expect(confirm.y + confirm.height).toBeLessThanOrEqual(bounds.y + bounds.height)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('touch emulation opens public and role drawers without locking the page after close', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  try {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open navigation' }).tap()
    await expect(page.getByRole('dialog', { name: 'Public navigation' })).toBeVisible()
    await page.getByRole('dialog', { name: 'Public navigation' }).getByRole('link', { name: 'For students' }).tap()
    await expect(page.getByRole('dialog', { name: 'Public navigation' })).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
    await page.goto('/recruiter/dashboard')
    await page.getByRole('button', { name: 'Open navigation' }).tap()
    await expect(page.getByRole('dialog', { name: 'PlaceSync navigation' })).toBeVisible()
    await page.getByRole('dialog', { name: 'PlaceSync navigation' }).getByRole('link', { name: 'Applicants' }).tap()
    await expect(page).toHaveURL(/\/recruiter\/applicants$/)
    await expect(page.getByRole('dialog', { name: 'PlaceSync navigation' })).toHaveCount(0)
  } finally {
    await context.close()
  }
})
