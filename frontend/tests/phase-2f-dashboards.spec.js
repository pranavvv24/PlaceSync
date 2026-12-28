import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const roles = ['student', 'officer', 'recruiter']
const gallery = `../docs/screenshots/phase-2f/batch-5/${process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'}`

test.setTimeout(240000)
test('all role dashboards reflow and render in both themes', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mkdir(gallery, { recursive: true })
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const theme of ['light', 'dark']) {
      await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
      for (const role of roles) {
        await page.goto(`/${role}/dashboard`)
        await expect(page.locator('#workspace-main h1')).toHaveCount(1)
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await page.evaluate(() => document.fonts.ready)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${role} ${width}px ${theme}`).toBeLessThanOrEqual(1)
        await page.screenshot({ path: `${gallery}/${role}-dashboard-${width}-${theme}.png`, animations: 'disabled' })
      }
    }
  }
  expect(errors).toEqual([])
})

test('dashboard metrics and direct actions reflect shared records', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => localStorage.setItem('placesync.theme', 'light'))
  await page.goto('/student/dashboard')
  const student = page.locator('#workspace-main')
  for (const [label, value] of [['Eligible drives', '3'], ['Active applications', '1'], ['Upcoming interviews', '1'], ['Offers received', '2']]) {
    await expect(student.getByRole('heading', { name: label }).locator('xpath=ancestor::section[1]')).toContainText(value)
  }
  await expect(student).toContainText('₹9.00 LPA annual')
  await student.getByRole('link', { name: 'Review missing skills' }).click()
  await expect(page).toHaveURL(/\/student\/skill-gap$/)
  await page.getByRole('navigation', { name: 'Student navigation' }).getByRole('link', { name: 'Dashboard' }).click()
  await student.getByRole('link', { name: 'Lumen Quay · Software associate' }).click()
  await page.getByRole('button', { name: 'Apply in demo' }).click()
  await page.getByRole('button', { name: 'Confirm demo action' }).click()
  await page.getByRole('navigation', { name: 'Student navigation' }).getByRole('link', { name: 'Dashboard' }).click()
  await expect(student.getByRole('heading', { name: 'Active applications' }).locator('xpath=ancestor::section[1]')).toContainText('2')
  await page.screenshot({ path: `${gallery}/student-dashboard-applied-1440-light.png`, animations: 'disabled' })

  await page.goto('/officer/dashboard')
  const officer = page.locator('#workspace-main')
  await expect(officer.getByRole('link', { name: '1 upcoming interview' })).toBeVisible()
  await officer.getByRole('link', { name: '2 academic records need review' }).click()
  await page.getByRole('button', { name: 'Verify Ishan Rao' }).click()
  await page.getByRole('navigation', { name: 'Officer navigation' }).getByRole('link', { name: 'Dashboard' }).click()
  await expect(officer.getByRole('link', { name: '1 academic record needs review' })).toBeVisible()
  await expect(officer.getByRole('heading', { name: 'Verified students' }).locator('xpath=ancestor::section[1]')).toContainText('3')
  await expect(officer.getByRole('heading', { name: 'Recent institutional activity' }).locator('xpath=ancestor::section[1]')).toContainText('Academic record verified for Ishan Rao')
  await page.screenshot({ path: `${gallery}/officer-dashboard-verified-1440-light.png`, animations: 'disabled' })

  await page.goto('/recruiter/dashboard')
  const recruiter = page.locator('#workspace-main')
  await expect(recruiter.getByRole('link', { name: 'Review 1 active application not shortlisted' })).toBeVisible()
  await expect(recruiter.getByRole('link', { name: 'Track 0 drives in officer review' })).toHaveCount(0)
  await expect(recruiter).toContainText('1 upcoming interviews')
  await recruiter.getByRole('link', { name: 'Open interviews' }).click()
  await expect(page).toHaveURL(/\/recruiter\/interviews$/)
  await page.getByRole('navigation', { name: 'Recruiter navigation' }).getByRole('link', { name: 'Shortlists' }).click()
  await page.getByRole('row', { name: /app-quay-platform/ }).getByRole('button', { name: 'Shortlist' }).click()
  await page.getByRole('navigation', { name: 'Recruiter navigation' }).getByRole('link', { name: 'Dashboard' }).click()
  await expect(recruiter).toContainText('No recruitment decisions need attention right now.')
  await expect(recruiter.getByRole('heading', { name: 'Shortlisted' }).locator('xpath=ancestor::section[1]')).toContainText('1')
  await page.screenshot({ path: `${gallery}/recruiter-dashboard-shortlisted-1440-light.png`, animations: 'disabled' })
})
