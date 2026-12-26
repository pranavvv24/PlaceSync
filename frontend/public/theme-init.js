// Runs before the document paints. Theme is the only persistent user preference.
try {
  const saved = localStorage.getItem('placesync.theme')
  const preference = ['light', 'dark', 'system'].includes(saved) ? saved : 'system'
  document.documentElement.dataset.theme = preference === 'system'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : preference
} catch {
  document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
