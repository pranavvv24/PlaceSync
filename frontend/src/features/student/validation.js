export function profileErrors(profile) {
  const errors = {}
  if (!profile.name.trim()) errors.name = 'Enter a fictional full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) errors.email = 'Enter a valid example email.'
  if (profile.phone && (!/^\+?[\d ()-]+$/.test(profile.phone) || !/^\d{7,15}$/.test(profile.phone.replace(/\D/g, '')))) {
    errors.phone = 'Enter 7 to 15 digits; spaces, parentheses and hyphens are allowed.'
  }
  for (const key of ['github','linkedin','portfolio']) {
    if (!profile[key]) continue
    try {
      if (new URL(profile[key]).protocol !== 'https:') errors[key] = 'Use an https:// address.'
    } catch { errors[key] = 'Enter a complete https:// address.' }
  }
  return errors
}
export async function pdfError(file) {
  if (!file.size || file.size > 5 * 1024 * 1024) return 'Choose a non-empty PDF of at most 5 MiB.'
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== 'application/pdf')) return 'Choose a PDF file.'
  return await file.slice(0,5).text() === '%PDF-' ? '' : 'File contents do not start with a PDF header.'
}
