import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const gallery = '../docs/screenshots/phase-2f/batch-1'
const stage = process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'
const destination = `${gallery}/${stage}`

async function capture(page, name) {
  await mkdir(destination, { recursive: true })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `${destination}/${name}.png`, animations: 'disabled' })
}

for (const role of ['student', 'officer', 'recruiter']) {
  test(`${role} shell: active navigation, responsive drawer and screenshots`, async ({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`/${role}/dashboard`)
    await expect(page.locator('#workspace-main h1')).toBeVisible()
    await expect(page.getByRole('navigation', { name: `${role[0].toUpperCase()}${role.slice(1)} navigation` }).first()
      .getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    await page.getByRole('button', { name: 'light theme' }).click()
    await capture(page, `${role}-shell-1440-light`)
    if (role === 'student') {
      await page.getByRole('button', { name: 'Collapse sidebar' }).click()
      await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
      await page.getByRole('link', { name: 'Dashboard' }).first().focus()
      await expect(page.getByRole('tooltip', { name: 'Dashboard' })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('tooltip', { name: 'Dashboard' })).toBeHidden()
      await capture(page, 'student-sidebar-collapsed-1440-light')
    }
    await page.getByRole('button', { name: 'dark theme' }).click()
    await capture(page, `${role}-shell-1440-dark`)

    for (const width of [375, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const size = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }))
      expect(size.document, `${role} at ${width}px`).toBeLessThanOrEqual(size.viewport + 1)
      if (width === 390) {
        await page.getByRole('button', { name: 'Open navigation' }).click()
        const drawer = page.getByRole('dialog', { name: 'PlaceSync navigation' })
        await expect(drawer).toBeVisible()
        await capture(page, `${role}-navigation-390-dark`)
        await drawer.getByRole('link', { name: 'Settings' }).scrollIntoViewIfNeeded()
        await expect(drawer.getByRole('link', { name: 'Settings' })).toBeVisible()
        await drawer.getByRole('button', { name: 'system theme' }).scrollIntoViewIfNeeded()
        await expect(drawer.getByRole('button', { name: 'system theme' })).toBeVisible()
        await capture(page, `${role}-navigation-bottom-390-dark`)
        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
      }
    }
    expect(errors).toEqual([])
  })
}

test('system theme, shared forms, table and dialog remain operable', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/design-system')
  await page.getByRole('button', { name: 'system theme' }).first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('table').first()).toBeVisible()
  await capture(page, 'design-system-1440-system')
  await page.goto('/student/offers')
  await page.getByRole('button', { name: 'Accept offer in demo' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Accept offer in demo' })
  await expect(dialog).toBeVisible()
  await capture(page, 'student-offer-dialog-1440-light')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
