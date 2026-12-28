import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const stage = process.env.PHASE2F_CAPTURE === 'before' ? 'before' : 'after'
const gallery = `../docs/screenshots/phase-2f/batch-7/${stage}`
const routes = [
  ['landing', '/'], ['login', '/login'], ['register', '/register'],
  ['student-dashboard', '/student/dashboard'], ['student-eligibility', '/student/eligibility-simulator'],
  ['student-trends', '/student/placement-trends'], ['officer-dashboard', '/officer/dashboard'],
  ['officer-students', '/officer/students'], ['recruiter-dashboard', '/recruiter/dashboard'],
  ['recruiter-applicants', '/recruiter/applicants'], ['recruiter-pipeline', '/recruiter/pipeline'],
  ['design-system', '/design-system'], ['preview-student', '/preview/student'],
]

test.setTimeout(420000)
test('theme and accessibility baseline screenshots', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const theme of ['light', 'dark']) {
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    for (const [name, route] of routes) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await page.screenshot({ path: `${gallery}/${name}-1440-${theme}.png`, animations: 'disabled' })
    }
  }
  await page.goto('/design-system')
  await page.getByRole('button', { name: 'Validate example' }).click()
  await page.getByLabel('Email address').focus()
  await page.screenshot({ path: `${gallery}/validation-focus-1440-dark.png`, animations: 'disabled' })
  await page.getByRole('button', { name: 'Example actions' }).click()
  await page.screenshot({ path: `${gallery}/menu-1440-dark.png`, animations: 'disabled' })
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Open dialog' }).click()
  await page.screenshot({ path: `${gallery}/dialog-1440-dark.png`, animations: 'disabled' })
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Show toast' }).click()
  await page.screenshot({ path: `${gallery}/toast-1440-dark.png`, animations: 'disabled' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/officer/students')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.screenshot({ path: `${gallery}/officer-drawer-390-dark.png`, animations: 'disabled' })
  if (stage === 'after') {
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const theme of ['light', 'dark']) {
      await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
      await page.goto('/design-system')
      await page.getByRole('button', { name: 'Validate example' }).click()
      await page.getByLabel('Email address').focus()
      await page.screenshot({ path: `${gallery}/validation-focus-1440-${theme}.png`, animations: 'disabled' })
      await page.getByRole('tab', { name: 'Progress & skills' }).click()
      await page.getByRole('tab', { name: 'Progress & skills' }).scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${gallery}/status-indicators-1440-${theme}.png`, animations: 'disabled' })
      await page.getByRole('heading', { name: 'Unable to load opportunities' }).scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${gallery}/empty-error-1440-${theme}.png`, animations: 'disabled' })
      await page.goto('/student/offers')
      await page.getByRole('button', { name: 'Accept offer in demo' }).first().click()
      await page.screenshot({ path: `${gallery}/offer-confirmation-1440-${theme}.png`, animations: 'disabled' })
    }
  }
  expect(errors).toEqual([])
})

test('representative axe audit in light and dark themes', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  const findings = []
  for (const theme of ['light', 'dark']) {
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    for (const [name, route] of routes) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      findings.push({ name, theme, violations: result.violations.map(v => ({
        id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })),
      })) })
    }
  }
  await writeFile(`${gallery}/axe-audit.json`, JSON.stringify(findings, null, 2))
  const counts = findings.filter(f => f.violations.length).map(f => `${f.name}/${f.theme}: ${f.violations.map(v => `${v.id}(${v.nodes.length})`).join(', ')}`)
  console.log('axe findings:', counts.length ? counts.join(' | ') : 'none')
  if (stage === 'after') expect(counts).toEqual([])
})

test('measure rendered foreground, controls and chart contrast', async ({ page }) => {
  await mkdir(gallery, { recursive: true })
  const samples = []
  for (const theme of ['light', 'dark']) {
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    for (const [route, selectors] of [
      ['/design-system', [
        ['text', '.panel h2', '.panel'], ['secondary', '.panel .text-secondary', '.panel'],
        ['button', '.btn-primary', '.btn-primary'], ['danger', '.btn-destructive', '.btn-destructive'],
        ['input', '.field', '.field'], ['placeholder', '.field[placeholder]::placeholder', '.field'],
        ['control-border', '.field', '.field'], ['focus-ring', '.field:focus-visible', '.field:focus-visible'],
        ['header', '.data-table th', '.data-table th'],
        ...['success', 'warning', 'error', 'info'].map(tone => [tone, `.tone-${tone}`, `.tone-${tone}`]),
      ]],
      ['/student/placement-trends', [
        ['nav', '.nav-item', '.desktop-sidebar'], ['chart-axis', '.recharts-cartesian-axis-tick-value', '.panel'],
        ['chart-primary', '.recharts-bar-rectangle path', '.panel'],
      ]],
      ['/preview/student', [['chart-secondary', '.recharts-pie-sector:nth-of-type(2) path', '.panel'], ['neutral', '.tone-neutral', '.tone-neutral']]],
    ]) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      if (route === '/design-system') {
        await page.getByRole('tab', { name: 'Progress & skills' }).click()
        await page.getByLabel('Student name').focus()
        await page.keyboard.press('Tab')
      }
      const result = await page.evaluate(items => {
        const channel = value => {
          const rgb = value.match(/[\d.]+/g)?.slice(0, 3).map(Number) || []
          return rgb.map(v => {
            const c = v / 255
            return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
          })
        }
        const luminance = value => {
          const [r, g, b] = channel(value)
          return .2126 * r + .7152 * g + .0722 * b
        }
        return items.map(([name, target, background]) => {
          const pseudo = target.endsWith('::placeholder')
          const element = document.querySelector(pseudo ? target.replace('::placeholder', '') : target)
          const surface = document.querySelector(background)
          if (!element || !surface) return { name, missing: target }
          const style = getComputedStyle(element, pseudo ? '::placeholder' : null)
          const foreground = name.startsWith('chart-') ? getComputedStyle(element).fill
            : name === 'control-border' ? style.borderColor : name === 'focus-ring' ? style.outlineColor : style.color
          const behind = getComputedStyle(surface).backgroundColor
          const a = luminance(foreground), b = luminance(behind)
          return { name, foreground, background: behind, ratio: Math.round(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)) * 100) / 100,
            ...(name === 'focus-ring' ? { visible: element.matches(':focus-visible'), outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth } : {}) }
        })
      }, selectors)
      samples.push({ theme, route, result })
    }
  }
  await writeFile(`${gallery}/contrast.json`, JSON.stringify(samples, null, 2))
  console.log('contrast measurements:', JSON.stringify(samples))
  if (stage === 'after') for (const { theme, route, result } of samples) for (const sample of result) {
    expect(sample.missing, `${theme} ${route} ${sample.name}`).toBeUndefined()
    expect(sample.ratio, `${theme} ${route} ${sample.name}: ${sample.foreground} on ${sample.background}`)
      .toBeGreaterThanOrEqual(sample.name.startsWith('chart-') || ['control-border', 'focus-ring'].includes(sample.name) ? 3 : 4.5)
    if (sample.name === 'focus-ring') {
      expect(sample.visible).toBe(true)
      expect(sample.outlineStyle).toBe('solid')
      expect(sample.outlineWidth).toBe('3px')
    }
  }
})

test('pre-paint system selection, manual overrides and blocked storage', async ({ page, browser }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/login')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'system theme' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'light theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.goto('/student/dashboard')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'system theme' }).first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  for (const path of ['/officer/dashboard', '/recruiter/dashboard', '/']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  }
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const context = await browser.newContext({ colorScheme: 'dark' })
  await context.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException('Storage disabled', 'SecurityError') }
    Storage.prototype.setItem = () => { throw new DOMException('Storage disabled', 'SecurityError') }
  })
  const privatePage = await context.newPage()
  const errors = []
  privatePage.on('pageerror', error => errors.push(error.message))
  try {
    await privatePage.goto('/login')
    await expect(privatePage.locator('html')).toHaveAttribute('data-theme', 'dark')
    await privatePage.getByRole('button', { name: 'light theme' }).click()
    await expect(privatePage.locator('html')).toHaveAttribute('data-theme', 'light')
    await privatePage.reload()
    await expect(privatePage.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(errors).toEqual([])
  } finally {
    await context.close()
  }
})

test('keyboard, form feedback, modal focus and effective narrow reflow', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/login')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  const email = page.getByLabel('Email address')
  await expect(email).toBeFocused()
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  const message = await email.getAttribute('aria-describedby')
  await expect(page.locator(`#${message}`)).toContainText('Complete this field.')
  await page.goto('/design-system')
  await page.getByRole('button', { name: 'Example actions' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitem', { name: 'Review component' })).toBeFocused()
  await page.keyboard.press('End')
  await expect(page.getByRole('menuitem', { name: 'Show notification' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Example actions' })).toBeFocused()
  await page.getByRole('tab', { name: 'Opportunities', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Progress & skills' })).toBeFocused()
  const opener = page.getByRole('button', { name: 'Open dialog' })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'A focused conversation' })
  await expect(dialog.getByRole('button', { name: 'Close dialog' })).toBeFocused()
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement.closest('dialog[open]'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  for (const [width, label] of [[1440, '100%'], [1024, '125% equivalent'], [640, '150% equivalent'], [320, '200% equivalent']]) {
    await page.setViewportSize({ width, height: 720 })
    for (const route of ['/login', '/student/eligibility-simulator', '/officer/students', '/recruiter/applicants']) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${route} at ${label} (${width} CSS px)`).toBeLessThanOrEqual(1)
    }
  }
  expect(errors).toEqual([])
})

test('chart, table and simulator expose useful accessibility-tree roles', async ({ page }) => {
  for (const route of ['/student/placement-trends', '/student/skill-gap', '/officer/students', '/recruiter/applicants']) {
    await page.goto(route)
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const client = await page.context().newCDPSession(page)
    const { nodes } = await client.send('Accessibility.getFullAXTree')
    const roles = nodes.filter(n => !n.ignored).map(n => n.role?.value)
    expect(roles, `${route} main landmark`).toContain('main')
    if (route === '/student/placement-trends') {
      await expect(page.getByRole('table', { name: 'Annual synthetic placement statistics' })).toBeVisible()
      expect(roles).toContain('table')
      expect(nodes.filter(n => !n.ignored && n.role?.value === 'application').map(n => n.name?.value))
        .toContain('Synthetic placement rate by year. Exact annual placed and eligible counts follow in the table.')
    }
    if (route === '/student/skill-gap') {
      await expect(page.getByRole('status').first()).toContainText(/%|Not available/)
      await page.getByLabel('Drive or job role').selectOption({ index: 1 })
      await expect(page.getByRole('status').first()).toContainText(/%|Not available/)
    }
  }
})

test('recruiter row actions and bulk selection work without a pointer', async ({ page }) => {
  await page.goto('/recruiter/pipeline')
  const row = page.getByRole('row', { name: /app-quay-platform/ })
  const shortlist = row.getByRole('button', { name: 'Shortlist app-quay-platform' })
  await shortlist.focus()
  await page.keyboard.press('Enter')
  await expect(row.getByRole('button', { name: 'Remove shortlist app-quay-platform' })).toBeVisible()
  const selection = page.getByRole('checkbox', { name: 'Select app-quay-platform for bulk advance' })
  await selection.focus()
  await page.keyboard.press('Space')
  await expect(selection).toBeChecked()
  const bulk = page.getByRole('button', { name: 'Advance 1 selected' })
  await bulk.focus()
  await page.keyboard.press('Enter')
  await expect(selection).not.toBeChecked()
  await expect(page.getByRole('status').first()).not.toBeEmpty()
})

test('reduced motion and forced colours keep keyboard actions available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await page.goto('/design-system')
  const button = page.getByRole('button', { name: 'Open dialog' })
  await button.focus()
  await expect(button).toBeFocused()
  const motion = await page.locator('.skeleton').first().evaluate(node => {
    const style = getComputedStyle(node)
    return { animation: style.animationName, transition: style.transitionDuration }
  })
  expect(motion.animation).toBe('none')
  expect(motion.transition).toMatch(/^(0s|0ms)$/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'A focused conversation' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  if (stage === 'after') {
    await mkdir(gallery, { recursive: true })
    await page.screenshot({ path: `${gallery}/forced-colours-focus-1440.png`, animations: 'disabled' })
  }
})
