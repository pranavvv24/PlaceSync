import { expect, test } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const gallery = '../docs/screenshots/phase-2f/final'
const routes = [
  ['public', 'landing', '/', 'LandingPage'],
  ['public', 'contact', '/contact', 'ContactPage'],
  ['public', 'privacy', '/privacy', 'LegalPage'],
  ['public', 'terms', '/terms', 'LegalPage'],
  ['public', 'status', '/status', 'DevelopmentStatusPage'],
  ['authentication', 'login', '/login', 'LoginForm'],
  ['authentication', 'register', '/register', 'RegisterForm'],
  ['authentication', 'forgot-password', '/forgot-password', 'ForgotForm'],
  ['authentication', 'reset-password', '/reset-password', 'LinkExamples'],
  ['authentication', 'verify-email', '/verify-email', 'LinkExamples'],
  ['authentication', 'accept-invitation', '/accept-invitation', 'LinkExamples'],
  ['student', 'dashboard', '/student/dashboard', 'Dashboard'],
  ['student', 'drives', '/student/drives', 'DrivesPage'],
  ['student', 'drive-detail', '/student/drives/quay-software', 'DrivePage'],
  ['student', 'applications', '/student/applications', 'ApplicationsPage'],
  ['student', 'application-detail', '/student/applications/app-quay-platform', 'ApplicationPage'],
  ['student', 'interviews', '/student/interviews', 'InterviewsPage'],
  ['student', 'offers', '/student/offers', 'OffersPage'],
  ['student', 'profile', '/student/profile', 'ProfilePage'],
  ['student', 'skills', '/student/skills', 'SkillsPage'],
  ['student', 'resume', '/student/resume', 'ResumePage'],
  ['student', 'eligibility-simulator', '/student/eligibility-simulator', 'EligibilityPage'],
  ['student', 'skill-gap', '/student/skill-gap', 'SkillGapPage'],
  ['student', 'policy-simulator', '/student/policy-simulator', 'PolicyPage'],
  ['student', 'placement-trends', '/student/placement-trends', 'Trends'],
  ['student', 'notifications', '/student/notifications', 'NotificationsPage'],
  ['student', 'settings', '/student/settings', 'SettingsPage'],
  ['officer', 'dashboard', '/officer/dashboard', 'Dashboard'],
  ['officer', 'students', '/officer/students', 'Students'],
  ['officer', 'student-detail', '/officer/students/lantern-demo-student', 'StudentDetail'],
  ['officer', 'verification', '/officer/verification', 'Verification'],
  ['officer', 'student-import', '/officer/students/import', 'StudentImport'],
  ['officer', 'companies', '/officer/companies', 'Companies'],
  ['officer', 'company-detail', '/officer/companies/company-1', 'CompanyDetail'],
  ['officer', 'drives', '/officer/drives', 'Drives'],
  ['officer', 'drive-create', '/officer/drives/create', 'Unavailable'],
  ['officer', 'drive-detail', '/officer/drives/quay-software', 'DriveDetail'],
  ['officer', 'drive-edit', '/officer/drives/quay-software/edit', 'DriveDetail'],
  ['officer', 'applications', '/officer/applications', 'OfficerOperations'],
  ['officer', 'recruitment', '/officer/recruitment', 'OfficerOperations'],
  ['officer', 'interviews', '/officer/interviews', 'OfficerOperations'],
  ['officer', 'offers', '/officer/offers', 'OfficerOperations'],
  ['officer', 'policies', '/officer/policies', 'Policies'],
  ['officer', 'analytics', '/officer/analytics', 'Analytics'],
  ['officer', 'reports', '/officer/reports', 'Reports'],
  ['officer', 'announcements', '/officer/announcements', 'Announcements'],
  ['officer', 'notifications', '/officer/notifications', 'Notifications'],
  ['officer', 'settings', '/officer/settings', 'Unavailable'],
  ['recruiter', 'dashboard', '/recruiter/dashboard', 'Dashboard'],
  ['recruiter', 'company', '/recruiter/company', 'Detail'],
  ['recruiter', 'institutions', '/recruiter/institutions', 'Participation'],
  ['recruiter', 'drives', '/recruiter/drives', 'Drives'],
  ['recruiter', 'drive-create', '/recruiter/drives/create', 'CreateDrive'],
  ['recruiter', 'drive-detail', '/recruiter/drives/quay-software', 'DriveReview'],
  ['recruiter', 'drive-edit', '/recruiter/drives/quay-software/edit', 'DriveReview'],
  ['recruiter', 'applicants', '/recruiter/applicants', 'Applicants'],
  ['recruiter', 'applicant-detail', '/recruiter/applicants/app-quay-platform', 'Detail'],
  ['recruiter', 'shortlists', '/recruiter/shortlists', 'Shortlists'],
  ['recruiter', 'pipeline', '/recruiter/pipeline', 'Shortlists'],
  ['recruiter', 'assessments', '/recruiter/assessments', 'Assessments'],
  ['recruiter', 'interviews', '/recruiter/interviews', 'Interviews'],
  ['recruiter', 'evaluations', '/recruiter/evaluations', 'Evaluations'],
  ['recruiter', 'offers', '/recruiter/offers', 'Offers'],
  ['recruiter', 'analytics', '/recruiter/analytics', 'Analytics'],
  ['recruiter', 'reports', '/recruiter/reports', 'RecruiterReports'],
  ['recruiter', 'notifications', '/recruiter/notifications', 'Notifications'],
  ['recruiter', 'settings', '/recruiter/settings', 'Settings'],
  ['shared-components', 'design-system', '/design-system', 'DesignShowcasePage'],
  ['shared-components', 'student-concept', '/preview/student', 'StudentPreviewPage'],
]

test.setTimeout(420000)
test('capture every canonical page template and index the final Edge gallery', async ({ page }) => {
  const errors = []
  const index = []
  page.on('pageerror', error => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => localStorage.setItem('placesync.theme', 'light'))
  expect(new Set(routes.map(row => row[2])).size).toBe(routes.length)
  for (const [group, name, route, component] of routes) {
    await mkdir(`${gallery}/${group}`, { recursive: true })
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `${route} 1440px overflow`).toBeLessThanOrEqual(1)
    const filename = `${group}/${name}-1440-light.png`
    await page.screenshot({ path: `${gallery}/${filename}`, animations: 'disabled' })
    index.push({ route, component, viewport: '1440×900', theme: 'light', filename })
  }
  const extra = [
    ['dark-theme', 'landing', '/', 1440, 900, 'dark'],
    ['dark-theme', 'student-dashboard', '/student/dashboard', 1440, 900, 'dark'],
    ['dark-theme', 'officer-dashboard', '/officer/dashboard', 1440, 900, 'dark'],
    ['dark-theme', 'recruiter-dashboard', '/recruiter/dashboard', 1440, 900, 'dark'],
    ['dark-theme', 'student-trends', '/student/placement-trends', 1440, 900, 'dark'],
    ['dark-theme', 'design-system', '/design-system', 1440, 900, 'dark'],
    ['mobile', 'landing', '/', 390, 844, 'dark'],
    ['mobile', 'student-drives', '/student/drives', 390, 844, 'dark'],
    ['mobile', 'officer-students', '/officer/students', 390, 844, 'dark'],
    ['mobile', 'recruiter-applicants', '/recruiter/applicants', 390, 844, 'dark'],
  ]
  for (const [group, name, route, width, height, theme] of extra) {
    await mkdir(`${gallery}/${group}`, { recursive: true })
    await page.setViewportSize({ width, height })
    await page.addInitScript(value => localStorage.setItem('placesync.theme', value), theme)
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready)
    const filename = `${group}/${name}-${width}-${theme}.png`
    await page.screenshot({ path: `${gallery}/${filename}`, animations: 'disabled' })
    index.push({ route, component: name, viewport: `${width}×${height}`, theme, filename })
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => localStorage.setItem('placesync.theme', 'light'))
  await page.goto('/officer/dashboard')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await page.screenshot({ path: `${gallery}/shared-components/collapsed-sidebar-1440-light.png`, animations: 'disabled' })
  index.push({ route: '/officer/dashboard', component: 'WorkspaceFrame (collapsed)', viewport: '1440×900', theme: 'light', filename: 'shared-components/collapsed-sidebar-1440-light.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.screenshot({ path: `${gallery}/mobile/officer-navigation-390-light.png`, animations: 'disabled' })
  index.push({ route: '/officer/dashboard', component: 'WorkspaceFrame drawer', viewport: '390×844', theme: 'light', filename: 'mobile/officer-navigation-390-light.png' })
  await writeFile(`${gallery}/index.md`, `# Phase 2F final Edge screenshots\n\nInstalled Microsoft Edge, fixed seed on each navigation; viewport screenshots (not full-page). Animations disabled and fonts settled. Demo reference date: 14 February 2027. Filenames relative to this directory.\n\n| Route | Page component | Viewport | Theme | File |\n|---|---|---|---|---|\n${index.map(entry => `| \`${entry.route}\` | ${entry.component} | ${entry.viewport} | ${entry.theme} | [${entry.filename}](${entry.filename}) |`).join('\n')}\n`)
  expect(errors).toEqual([])
})

test('invalid identifiers, unknown pages and recruiter compatibility alias recover safely', async ({ page }) => {
  await page.goto('/officer/students/import')
  await expect(page.getByRole('navigation', { name: 'Officer navigation' }).getByRole('link', { name: 'Bulk import' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('navigation', { name: 'Officer navigation' }).getByRole('link', { name: 'Students', exact: true })).not.toHaveAttribute('aria-current', 'page')
  await page.goto('/officer/students/student-002')
  await expect(page.getByRole('navigation', { name: 'Officer navigation' }).getByRole('link', { name: 'Students', exact: true })).toHaveAttribute('aria-current', 'page')
  const cases = [
    ['/student/drives/invalid-id', /not found|unavailable/i],
    ['/student/applications/invalid-id', /not found|unavailable/i],
    ['/officer/students/invalid-id', /not found/i],
    ['/officer/companies/invalid-id', /not found/i],
    ['/officer/drives/invalid-id', /not found/i],
    ['/recruiter/drives/invalid-id', /unavailable/i],
    ['/recruiter/applicants/invalid-id', /unavailable/i],
    ['/student/unknown-page', /not found|unavailable/i],
    ['/officer/unknown-page', /not found/i],
    ['/recruiter/unknown-page', /unavailable/i],
    ['/unknown-page', /not found/i],
  ]
  for (const [route, title] of cases) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  }
  await page.goto('/recruiter/recruitment')
  await expect(page).toHaveURL(/\/recruiter\/pipeline$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recruitment pipeline')
  await page.goto('/recruiter/shortlisted')
  await expect(page).toHaveURL(/\/recruiter\/shortlists$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Shortlists')
})
