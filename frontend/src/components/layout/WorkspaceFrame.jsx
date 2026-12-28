import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Brand from '../shared/Brand'
import ThemeSwitcher from '../shared/ThemeSwitcher'
import Dialog from '../ui/Dialog'
import { IconButton } from '../ui/Button'

export default function WorkspaceFrame({ home, title, subtitle, navigation, sidebarActions, headerActions, banner, footer }) {
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = `${title} · PlaceSync`
    document.getElementById('workspace-main')?.focus()
    window.scrollTo(0, 0)
  }, [pathname, title])
  useEffect(() => {
    const media = matchMedia('(min-width: 1024px)')
    const close = event => { if (event.matches) setDrawer(false) }
    media.addEventListener('change', close)
    return () => media.removeEventListener('change', close)
  }, [])
  function sidebar(compact, mobile = false) {
    const close = () => setDrawer(false)
    return <div className="flex min-h-0 flex-1 flex-col">
      {!mobile && <div className={`flex h-[var(--header-height)] shrink-0 items-center border-b border-line ${compact ? 'justify-center' : 'px-6'}`}><Link to={home}><Brand compact={compact} /></Link></div>}
      <div className={`min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden py-6 ${compact ? 'px-3' : 'px-4'}`}>{navigation(compact, close, mobile)}</div>
      <div className={`max-h-[45dvh] shrink-0 overflow-y-auto border-t border-line py-4 ${compact ? 'px-3' : 'px-4'}`}>
        {sidebarActions?.(compact, close)}
        <div className="mt-3"><ThemeSwitcher compact={compact} /></div>
        {!mobile && <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-xs text-secondary hover:bg-surface-alt">
          {collapsed ? <PanelLeftOpen size={18} /> : <><PanelLeftClose size={16} />Collapse sidebar</>}
        </button>}
      </div>
    </div>
  }
  return <div className={`workspace ${collapsed ? 'is-collapsed' : ''}`}>
    <a href="#workspace-main" className="skip-link btn btn-primary">Skip to content</a>
    <aside className="desktop-sidebar border-r border-line bg-surface">{sidebar(collapsed)}</aside>
    <div className="workspace-body">
       <header className="flex h-[var(--header-height)] items-center justify-between gap-2 border-b border-line bg-surface px-[var(--content-gutter)]">
        <div className="flex min-w-0 items-center gap-2"><span className="lg:hidden"><IconButton label="Open navigation" onClick={() => setDrawer(true)}><Menu size={21} /></IconButton></span>
           <span className="truncate font-medium" title={title}>{title}</span><span className="ml-2 hidden border-l border-line pl-4 text-xs text-secondary md:inline">{subtitle}</span></div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">{headerActions}</div>
      </header>
       <main id="workspace-main" tabIndex={-1} className="mx-auto max-w-[var(--content-max)] px-[var(--content-gutter)] py-6 outline-none sm:py-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4 text-xs text-secondary">{banner}</div>
        <Outlet />
        <footer className="mt-10 flex flex-wrap justify-between gap-2 border-t border-line pt-5 text-xs text-secondary">
          <span>PlaceSync · Thoughtful decisions. Better opportunities.</span><span>{footer}</span></footer>
      </main>
    </div>
    <Dialog open={drawer} onClose={() => setDrawer(false)} title="PlaceSync navigation" drawer>{sidebar(false, true)}</Dialog>
  </div>
}
