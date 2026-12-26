import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function usePageDetails(title, description) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = `${title} · PlaceSync`
    const meta = document.querySelector('meta[name="description"]')
    const previous = meta.content
    meta.content = description
    const target = document.getElementById(hash.slice(1)) || document.getElementById('public-main')
    target?.focus({ preventScroll: true })
    if (hash && target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    return () => { meta.content = previous }
  }, [title, description, pathname, hash])
}
