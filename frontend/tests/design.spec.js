import { test, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const screenshotFolder = '../docs/screenshots/phase-2a'
test.beforeAll(async () => { await mkdir(screenshotFolder, { recursive: true }) })

test('showcase controls, validation, table, tabs and feedback', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/design-system')
  await expect(page.getByRole('heading', { name: 'Designed for clarity.' })).toBeVisible()
  await page.getByRole('button', { name: 'Validate example', exact: true }).click()
  await expect(page.getByText('Enter a valid example email, such as aanya@example.test.')).toBeVisible()
  await expect(page.getByLabel('Email address')).toBeFocused()
  await page.getByLabel('Email address').fill('aanya@example.test')
  await page.getByRole('button', { name: 'Validate example', exact: true }).click()
  await expect(page.getByRole('status', { name: 'Toast notification' })).toContainText('Nothing was submitted or saved')
  await page.getByLabel('Example password', { exact: true }).fill('fictional-passphrase')
  await page.getByRole('button', { name: 'Show password', exact: true }).click()
  await expect(page.getByLabel('Example password', { exact: true })).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Hide password', exact: true }).click()
  await expect(page.getByLabel('Example password', { exact: true })).toHaveAttribute('type', 'password')
  await page.getByLabel('Department', { exact: true }).selectOption('Electronics')
  await page.getByLabel('Career interests').fill('Learn API design')
  await page.getByLabel('Remote', { exact: true }).check()
  await page.getByLabel('Include internship examples').uncheck()
  await page.getByRole('switch', { name: 'Interview reminders' }).click()
  await expect(page.getByRole('switch', { name: 'Interview reminders' })).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByLabel('Verified academic record')).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Disabled', exact: true })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Loading example', exact: true })).toBeDisabled()
  for (const variant of ['Primary', 'Secondary', 'Outline', 'Ghost']) {
    await page.getByRole('button', { name: variant, exact: true }).click()
    await expect(page.getByRole('status', { name: 'Toast notification' })).toContainText('action preview')
  }
  await page.getByRole('button', { name: 'Bookmark example' }).click()
  await expect(page.getByRole('button', { name: 'Bookmark example' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByText('Page 2 of 2')).toBeVisible()
  await page.getByRole('button', { name: 'Previous', exact: true }).click()
  await page.getByRole('searchbox').fill('Northstar')
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(2)
  await page.getByRole('searchbox').fill('no-such-company')
  await expect(page.getByRole('heading', { name: 'No opportunities found' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(4)
  await page.getByRole('tab', { name: 'Opportunities', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Progress & skills' })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('End')
  await expect(page.getByText('Fictional offer', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Try again', exact: true }).click()
  await expect(page.getByText('Example recovered')).toBeVisible()
  await page.getByRole('button', { name: 'Show error again' }).click()
  await expect(page.getByRole('alert')).toContainText('Unable to load')
  await page.getByRole('button', { name: 'Show toast', exact: true }).click()
  await page.getByRole('button', { name: 'Dismiss notification' }).click()
  await expect(page.getByRole('status', { name: 'Toast notification' })).toBeEmpty()
  expect(errors).toEqual([])
})

test('dialog keyboard trap, Escape restoration and dropdown keyboard', async ({ page }) => {
  await page.goto('/design-system')
  const opener = page.getByRole('button', { name: 'Open dialog', exact: true })
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement.closest('dialog[open]'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener).toBeFocused()
  await page.getByRole('button', { name: 'Destructive', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm example' }).click()
  await expect(page.getByRole('status', { name: 'Toast notification' })).toContainText('No records changed')
  await page.getByRole('button', { name: 'Example actions', exact: true }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitem', { name: 'Review component' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitem', { name: 'Show notification' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status', { name: 'Toast notification' })).toContainText('Components communicate')
  await page.getByRole('button', { name: 'Bookmark example' }).focus()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
})

test('themes persist, system follows OS, roles and sidebar work', async ({ page }) => {
  await page.goto('/preview/student')
  await page.getByRole('button', { name: 'dark theme', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'light theme', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'system theme', exact: true }).click()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByLabel('Development role preview').selectOption('officer')
  await expect(page.getByRole('button', { name: 'Students', exact: true })).toBeVisible()
  await page.getByLabel('Development role preview').selectOption('recruiter')
  await expect(page.getByRole('button', { name: 'Candidates', exact: true })).toBeVisible()
  await page.getByLabel('Development role preview').selectOption('student')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await expect(page.locator('.workspace')).toHaveClass(/is-collapsed/)
  await page.getByRole('link', { name: 'Overview', exact: true }).focus()
  await expect(page.getByRole('tooltip')).toContainText('Overview')
  await page.screenshot({ path: `${screenshotFolder}/student-collapsed.png`, fullPage: true, animations: 'disabled' })
  await page.getByRole('button', { name: 'Expand sidebar' }).click()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('later approved phase')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('no signed-in session')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Notifications preview' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Profile menu' }).click()
  await page.getByRole('menuitem', { name: 'View sample profile' }).click()
  await expect(page.getByRole('dialog')).toContainText('Sample profile')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'View preview' }).first().click()
  await expect(page.getByRole('dialog')).toContainText('Meridian Systems')
  await page.getByRole('button', { name: 'Back to overview' }).click()
  await page.getByRole('button', { name: 'Explore the concept' }).click()
  await expect(page.getByRole('dialog')).toContainText('Phase 2A demonstrates this entry point only')
  await page.getByRole('button', { name: 'Understood' }).click()
})

test('mobile drawer closes and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/preview/student')
  const opener = page.getByRole('button', { name: 'Open navigation' })
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.screenshot({ path: `${screenshotFolder}/mobile-navigation.png`, fullPage: false, animations: 'disabled' })
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.click()
  await page.getByRole('dialog').getByRole('link', { name: 'Design system' }).click()
  await expect(page.getByRole('heading', { name: 'Designed for clarity.' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await opener.click()
  await page.getByRole('dialog').getByRole('button', { name: 'dark theme', exact: true }).click()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

for (const width of [375, 390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`responsive ${width}px ${theme}: both review pages`, async ({ page }) => {
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
      await page.setViewportSize({ width, height: 1000 })
      for (const [route, name] of [['/preview/student', 'student'], ['/design-system', 'showcase']]) {
        await page.goto(route)
        await expect(page.locator('#workspace-main h1')).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }))
        expect(dimensions.content).toBeLessThanOrEqual(dimensions.width)
        await page.screenshot({ path: `${screenshotFolder}/${name}-${width}-${theme}.png`, fullPage: true, animations: 'disabled' })
        if (width >= 1024) {
          const bounds = await page.evaluate(() => ({
            sidebarRight: document.querySelector('.desktop-sidebar').getBoundingClientRect().right,
            bodyLeft: document.querySelector('.workspace-body').getBoundingClientRect().left,
          }))
          expect(bounds.bodyLeft).toBeGreaterThanOrEqual(bounds.sidebarRight)
        }
      }
      expect(errors).toEqual([])
    })
  }
}

test('reduced motion and semantic text contrast', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/design-system')
  expect(await page.locator('.skeleton').first().evaluate(node => getComputedStyle(node).animationName)).toBe('none')
  for (const theme of ['light', 'dark']) {
    await page.getByRole('button', { name: `${theme} theme`, exact: true }).first().click()
    const ratios = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement)
      const luminance = token => {
        let hex = style.getPropertyValue(token).trim().replace('#', '')
        if (hex.length === 3) hex = [...hex].map(x => x + x).join('')
        const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
        return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
      }
      return [['--ink', '--surface'], ['--secondary', '--canvas'], ['--secondary', '--surface'], ['--muted', '--surface'], ['--brand-text', '--brand-soft'], ['--success-text', '--success-soft'], ['--warning-text', '--warning-soft'], ['--error-text', '--error-soft'], ['--info-text', '--info-soft'], ['--on-brand', '--brand']].map(([a, b]) => {
        const l1 = luminance(a), l2 = luminance(b)
        return { pair: `${a}/${b}`, ratio: (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05) }
      })
    })
    for (const result of ratios) expect(result.ratio, `${theme} ${result.pair}`).toBeGreaterThanOrEqual(4.5)
  }
})

test('health page still reads the actual backend', async ({ page }) => {
  await page.goto('/preview/student')
  await page.getByRole('link', { name: 'System status' }).click()
  await expect(page).toHaveURL(/\/status$/)
  await expect(page.getByText('Connected', { exact: true })).toBeVisible({ timeout: 12000 })
  await page.getByRole('button', { name: 'Check again' }).click()
  await expect(page.getByText('Connected', { exact: true })).toBeVisible()
})

test('production excludes review routes and demonstration code', async ({ page }) => {
  for (const route of ['/design-system', '/preview/student']) {
    await page.goto(`http://localhost:4173${route}`)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await expect(page.getByText('Meridian Systems')).toHaveCount(0)
  }
  await page.goto('http://localhost:4173/')
  await expect(page.getByRole('link', { name: 'Open student concept' })).toHaveCount(0)
  await page.goto('http://localhost:4173/status')
  await expect(page.getByRole('link', { name: 'Open student concept' })).toHaveCount(0)
})
