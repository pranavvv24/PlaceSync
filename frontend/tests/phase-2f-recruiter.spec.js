import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const routes = [
  'dashboard', 'company', 'institutions', 'drives', 'drives/create',
  'drives/quay-software', 'drives/quay-software/edit', 'applicants',
  'applicants/app-quay-platform', 'shortlists', 'pipeline', 'assessments',
  'interviews', 'evaluations', 'offers', 'analytics', 'reports',
  'notifications', 'settings',
]
const gallery = `../docs/screenshots/phase-2f/batch-4/${process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'}`
test.setTimeout(240000)

test('all recruiter patterns have matched desktop and phone browser captures', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mkdir(gallery, { recursive: true })
  for (const [width, height, theme] of [[1440, 900, 'light'], [390, 844, 'dark']]) {
    await page.setViewportSize({ width, height })
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    for (const route of routes) {
      await page.goto(`/recruiter/${route}`)
      await expect(page.locator('#workspace-main h1')).toHaveCount(1)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} ${width}px`).toBeLessThanOrEqual(1)
      await page.screenshot({ path: `${gallery}/${route.replaceAll('/', '-')}-${width}-${theme}.png`, animations: 'disabled' })
    }
  }
  expect(errors).toEqual([])
})

test('all recruiter routes reflow at five widths without document overflow', async ({ page }) => {
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const route of routes) {
      await page.goto(`/recruiter/${route}`)
      await expect(page.locator('#workspace-main h1')).toHaveCount(1)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} ${width}px`).toBeLessThanOrEqual(1)
    }
  }
})

test('phone report options retain selected columns and keep preview in reach', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/recruiter/reports')
  await expect(page.getByRole('heading', { name: 'Report preview · 1 record' })).toBeVisible()
  const toggle = page.getByRole('button', { name: 'Show filters and columns' })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await expect(page.getByRole('combobox', { name: 'Institution' })).toBeVisible()
  await page.getByRole('combobox', { name: 'Status' }).selectOption('Withdrawn')
  await expect(page.getByRole('heading', { name: 'Report preview · 0 records' })).toBeVisible()
  await page.screenshot({ path: `${gallery}/reports-filters-390-light.png`, animations: 'disabled' })
  await page.getByRole('button', { name: 'Hide filters and columns' }).click()
  await expect(page.locator('#workspace-main')).toContainText('0 records in Applicants')
  await expect(page.getByRole('button', { name: 'Download CSV' })).toBeDisabled()
  await page.getByRole('button', { name: 'Show filters and columns' }).click()
  await expect(page.getByRole('combobox', { name: 'Status' })).toHaveValue('Withdrawn')
})

test('phone offer zero state, named stages and draft review are legible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => localStorage.setItem('placesync.theme', 'dark'))
  await page.goto('/recruiter/offers')
  await expect(page.getByText('No offers issued yet')).toBeVisible()
  await page.screenshot({ path: `${gallery}/offers-empty-390-dark.png`, animations: 'disabled' })
  await page.goto('/recruiter/pipeline')
  await expect(page.getByRole('table', { name: 'Recruitment pipeline' })).toContainText('Technical interview')
  await expect(page.getByRole('table', { name: 'Recruitment pipeline' })).not.toContainText('Stage2')
  await page.goto('/recruiter/drives/quay-software/edit')
  await expect(page.locator('#workspace-main')).toContainText('Review-only proposal')
  await expect(page.locator('#workspace-main')).toContainText('Minimum CGPA')
})

test('assessment result, draft feedback and interview conflict remain understandable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/recruiter/assessments')
  await page.getByRole('button', { name: 'Create assessment' }).click()
  await page.getByRole('button', { name: 'Assign candidate' }).click()
  await page.getByRole('button', { name: 'Mark attended' }).click()
  await page.getByLabel('Score').fill('70')
  await page.getByRole('button', { name: 'Record result' }).click()
  await expect(page.getByRole('table', { name: 'Assigned assessment results' })).toContainText('70')
  await page.screenshot({ path: `${gallery}/assessments-result-1440-light.png`, animations: 'disabled' })
  await page.getByRole('navigation', { name: 'Recruiter navigation' }).getByRole('link', { name: 'Candidate evaluations' }).click()
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.locator('#workspace-main')).toContainText('Draft')
  await page.screenshot({ path: `${gallery}/evaluations-draft-1440-light.png`, animations: 'disabled' })
  await page.getByRole('navigation', { name: 'Recruiter navigation' }).getByRole('link', { name: 'Interviews' }).click()
  await page.getByLabel('Start time (ISO with IST offset)').fill('2027-02-17T10:30:00+05:30')
  await page.getByRole('button', { name: 'Schedule interview' }).click()
  await expect(page.getByRole('status').first()).toContainText(/overlap|conflict|already|occupied/i)
  await page.screenshot({ path: `${gallery}/interviews-conflict-1440-light.png`, animations: 'disabled' })
})
