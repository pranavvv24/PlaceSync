import { expect, test } from '@playwright/test'

test('sign in validates locally; visibility and remember preference do not create a session', async ({ page }) => {
  const writes = []
  page.on('request', req => {
    if (req.method() !== 'GET' || new URL(req.url()).pathname.startsWith('/api/')) writes.push(req.url())
  })
  await page.goto('/login')
  const submit = page.getByRole('button', { name: 'Sign in', exact: true })
  await submit.click()
  await expect(page.getByLabel('Email address')).toBeFocused()
  await page.getByLabel('Email address').fill('invalid')
  await expect(page.getByText('Enter an email address such as', { exact: false })).toBeVisible()
  await page.getByLabel('Email address').fill('visitor@example.test')
  const password = page.locator('input[name=password]')
  await password.fill('fictional-example')
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(password).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Hide password' }).click()
  await page.getByLabel('Remember me').check()
  // The in-memory check lasts 300 ms; observe its disabled state during submission
  // rather than racing a locator against the completed draft message.
  await page.evaluate(() => {
    const button = document.querySelector('form button[type="submit"]')
    window.__loginBusyObserved = new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (button.disabled) { observer.disconnect(); resolve(true) }
      })
      observer.observe(button, { attributes: true, attributeFilter: ['disabled'] })
      setTimeout(() => { observer.disconnect(); resolve(false) }, 1000)
    })
  })
  await submit.click()
  expect(await page.evaluate(() => window.__loginBusyObserved)).toBe(true)
  await expect(page.getByRole('status')).toContainText('No sign-in took place')
  expect(writes).toEqual([])
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k !== 'placesync.theme').concat(Object.keys(sessionStorage)))).toEqual([])
  expect(await page.context().cookies()).toEqual([])
  await page.reload()
  await expect(password).toHaveValue('')
  await expect(page.getByLabel('Remember me')).not.toBeChecked()
})

test('student password confirmation, officer and recruiter access requests are separate drafts', async ({ page }) => {
  await page.goto('/register?intent=unknown')
  await expect(page.getByLabel('Student', { exact: true })).toBeChecked()
  await page.getByLabel('Full name').fill('Example Student')
  await page.getByLabel('Institution', { exact: false }).first().fill('Example Institute')
  await page.getByLabel('Institutional email').fill('student@example.test')
  await page.getByLabel('Registration or roll number').fill('00045')
  await page.locator('[name=newPassword]').fill('example-passphrase')
  await page.locator('[name=confirm]').fill('different')
  await page.getByRole('button', { name: 'Check registration draft' }).click()
  await expect(page.getByText('The passwords do not match.')).toBeVisible()
  await page.locator('[name=confirm]').fill('example-passphrase')
  await page.getByRole('button', { name: 'Check registration draft' }).click()
  await expect(page.getByRole('status')).toContainText('No account was created')
  for (const role of ['Placement officer', 'Recruiter']) {
    // Changing intent replaces the form through the URL; re-query the radio after navigation.
    await page.getByLabel(role, { exact: true }).click()
    await expect(page.getByLabel(role, { exact: true })).toBeChecked()
    await expect(page.locator('input[type=password]')).toHaveCount(0)
    await page.getByLabel('Official work email').fill('office@example.test')
    if (role === 'Recruiter') {
      await page.getByLabel('Full name').fill('Example Recruiter')
      await page.getByLabel('Company name').fill('Example Company')
      await page.getByLabel('Designation').fill('Hiring lead')
    } else await page.getByLabel('Institution').fill('Example Institute')
    await page.getByRole('button', { name: 'Preview access request' }).click()
    await expect(page.getByRole('status')).toContainText('no access request was sent')
  }
  await page.getByLabel('Student', { exact: true }).click()
  await expect(page.getByLabel('Student', { exact: true })).toBeChecked()
  await expect(page.locator('[name=newPassword]')).toHaveValue('')
})

test('recovery, verification and invitation examples never consume a token', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await page.getByLabel('Email address').fill('learner@example.test')
  await page.getByRole('button', { name: 'Preview recovery instructions' }).click()
  await expect(page.getByRole('status')).toContainText('No email was sent')
  await page.getByRole('link', { name: 'Explore reset example' }).click()
  for (const route of ['reset-password', 'accept-invitation']) {
    await page.goto(`/${route}`)
    if (route === 'accept-invitation') await page.getByLabel('Full name').fill('Example Officer')
    await page.locator('[name=newPassword]').fill('fictional-example')
    await page.locator('[name=confirm]').fill('fictional-example')
    await page.locator('button[type=submit]').click()
    await expect(page.getByRole('status')).toContainText(route === 'reset-password' ? 'No password was changed' : 'No invitation was accepted')
    for (const state of ['Invalid', 'Expired']) {
      await page.getByLabel('Example link state').selectOption(state)
      await expect(page.getByRole('heading', { name: new RegExp(state) })).toBeVisible()
      await expect(page.locator('form')).toHaveCount(0)
    }
  }
  await page.goto('/verify-email')
  await page.getByRole('button', { name: 'Preview resend' }).click()
  await expect(page.getByRole('status')).toContainText('No email was sent')
  await page.getByLabel('Example link state').selectOption('Verified')
  await expect(page.getByText('No email address was verified', { exact: false })).toBeVisible()
  await page.getByLabel('Example link state').selectOption('Expired')
  await expect(page.getByText('example verification link has expired', { exact: false })).toBeVisible()
})
