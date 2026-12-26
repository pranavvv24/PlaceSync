import { Monitor, Server, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import Brand from '../components/shared/Brand'
import ThemeSwitcher from '../components/shared/ThemeSwitcher'
import Status from '../components/ui/Status'
import { useHealth } from '../features/health/useHealth'

export default function DevelopmentStatusPage() {
  useEffect(() => { document.title = 'Development status · PlaceSync' }, [])
  const { state, time, retry } = useHealth()
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-5">
          <Link to="/" aria-label="PlaceSync home"><Brand /></Link>
          <span className="ml-auto text-sm text-secondary">Development</span>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-5 py-12 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-text">Phase 1 · Project foundation</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Development status</h1>
        <p className="mt-2 text-sm text-secondary">Campus Placement &amp; Decision Support Platform</p>
        <section className="mt-7 overflow-hidden rounded-lg border border-line bg-surface">
          <h2 className="border-b border-line px-5 py-4 font-semibold">System connectivity</h2>
          <dl aria-live="polite" className="divide-y divide-line px-5">
            {[[Monitor, 'Frontend', 'running'], [Server, 'Backend API', state]].map(([Icon, name, status]) => (
              <div key={name} className="flex flex-wrap items-center justify-between gap-3 py-5">
                <dt className="flex items-center gap-3 text-sm"><Icon size={18} className="text-secondary" />{name}</dt>
                <dd><Status state={status} /></dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas px-5 py-4">
            <span className="text-sm text-secondary">Last checked: {time?.toLocaleTimeString() ?? '—'}</span>
            <button type="button" disabled={state === 'checking'} onClick={retry}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">
              <RefreshCw size={16} /> Check again
            </button>
          </div>
        </section>
        <div className="mt-6"><ThemeSwitcher /></div>
        {import.meta.env.DEV && <nav aria-label="Development previews" className="mt-6 flex flex-wrap gap-3">
           <Link className="btn btn-outline" to="/student/dashboard">Open student portal demo</Link>
           <Link className="btn btn-outline" to="/officer/dashboard">Open officer portal demo</Link>
           <Link className="btn btn-outline" to="/recruiter/dashboard">Open recruiter portal demo</Link>
          <Link className="btn btn-primary" to="/preview/student">Open student concept</Link>
          <Link className="btn btn-outline" to="/design-system">Explore design system</Link>
        </nav>}
      </main>
    </>
  )
}
