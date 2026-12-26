export const minimumPasswordLength = 12
export const emptyPasswordPair = { newPassword: '', confirm: '' }

export function validateDraft(values) {
  const errors = {}
  for (const [name, value] of Object.entries(values)) {
    if (!value.trim()) errors[name] = 'Complete this field.'
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter an email address such as learner@example.test.'
  }
  if (values.newPassword && values.newPassword.length < minimumPasswordLength) {
    errors.newPassword = `Use at least ${minimumPasswordLength} characters.`
  }
  if (values.confirm && values.confirm !== values.newPassword) errors.confirm = 'The passwords do not match.'
  return errors
}
