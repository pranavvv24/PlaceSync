import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Brand from '../shared/Brand'
import ThemeSwitcher from '../shared/ThemeSwitcher'
import Dialog from '../ui/Dialog'
import { IconButton } from '../ui/Button'

const sections = [
  ['Features', 'features'], ['How it works', 'how-it-works'], ['For students', 'students'],
  ['For institutions', 'institutions'], ['For recruiters', 'recruiters'],
]

function SectionLinks({ onClick }) {
  return sections.map(([label, id]) => <Link key={id} to={`/#${id}`} onClick={onClick}>{label}</Link>)
}

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <>
    <a href="#public-main" className="skip-link btn btn-primary">Skip to content</a>
    <header className="border-b border-line bg-surface"><div className="site-width flex min-h-18 items-center justify-between gap-3">
      <Link to="/" aria-label="PlaceSync home" className="site-brand-full shrink-0"><Brand /></Link>
      <Link to="/" aria-label="PlaceSync home" className="site-brand-compact"><Brand compact /></Link>
      <nav aria-label="Platform" className="hidden items-center gap-5 xl:flex"><SectionLinks /></nav>
      <div className="flex items-center gap-3"><div className="hidden sm:block"><ThemeSwitcher /></div>
        <Link className="btn btn-ghost hidden sm:inline-flex" to="/login">Sign in</Link>
        <Link className="btn btn-primary" to="/register">Get started</Link>
        <div className="xl:hidden"><IconButton label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></IconButton></div>
      </div>
    </div></header>
    <Dialog title="Public navigation" drawer open={open} onClose={close}>
      <nav aria-label="Mobile public navigation" className="site-menu"><SectionLinks onClick={close} />
        <Link to="/login" onClick={close}>Sign in</Link><Link to="/register" onClick={close}>Get started</Link></nav>
      <ThemeSwitcher />
    </Dialog>
    <main id="public-main" tabIndex={-1}><Outlet /></main>
    <footer className="border-t border-line bg-surface"><div className="site-width grid gap-8 py-10 sm:grid-cols-3">
      <div><Link to="/"><Brand /></Link><p className="mt-3 text-secondary">Campus placement &amp; decision support</p></div>
      <nav className="footer-links" aria-label="Explore"><strong>Explore</strong><SectionLinks /></nav>
      <nav className="footer-links" aria-label="Information"><strong>Information</strong>
        <Link to="/contact">Contact</Link><Link to="/privacy">Provisional privacy policy</Link><Link to="/terms">Provisional terms</Link><Link to="/status">System status</Link>
      </nav>
    </div></footer>
  </>
}
