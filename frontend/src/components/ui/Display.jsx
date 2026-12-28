import { Check, LoaderCircle, Inbox, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from './Button'

export function Card({ title, description, action, children, className = '' }) {
  return <section className={`panel ${className}`}>
    {(title || description || action) && <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      {(title || description) && <div>{title && <h2 className="!text-base">{title}</h2>}
        {description && <p className="mt-1 text-[length:var(--text-support)] text-secondary">{description}</p>}</div>}{action}
    </div>}{children}
  </section>
}
export function BentoGrid({ children, className = '' }) { return <div className={`bento ${className}`}>{children}</div> }
export function MetricCard({ label, value, note, icon: Icon, className = '' }) {
  return <section className={`panel ${className}`}>
    <div className="flex items-center justify-between gap-3 text-secondary"><h2 className="!text-sm !font-medium">{label}</h2>{Icon && <Icon size={19} />}</div>
    <p className="mt-3 text-[2rem] font-semibold leading-tight tracking-tight tabular-nums">{value}</p>
    {note && <p className="mt-3 text-[length:var(--text-support)] text-secondary">{note}</p>}
  </section>
}
export function StatusBadge({ tone = 'neutral', children }) {
  return <span className={`badge tone-${tone}`}>{tone === 'success' && <Check size={12} aria-hidden="true" />}{children}</span>
}
export function Avatar({ name, size = 'md' }) {
  return <span role="img" aria-label={name}
    className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-text ${size === 'sm' ? 'size-8 text-xs' : 'size-10 text-sm'}`}>
    {name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('')}
  </span>
}
export function Breadcrumb({ items }) {
  return <nav aria-label="Breadcrumb"><ol className="flex flex-wrap gap-2 text-xs text-secondary">{items.map((item, index) =>
    <li key={item.label} className="flex gap-2">{index > 0 && <span aria-hidden="true">/</span>}
      {item.to ? <Link className="hover:text-brand-text" to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
    </li>)}</ol></nav>
}
export function ProgressBar({ value, label }) {
  const percentage = Math.max(0, Math.min(100, value))
  return <div><div className="mb-2 flex justify-between gap-3 text-xs"><span>{label}</span><span className="text-secondary">{percentage}%</span></div>
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
      <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
    </div></div>
}
export function Spinner({ label = 'Loading' }) { return <span role="status" className="inline-flex items-center gap-2 text-secondary"><LoaderCircle size={20} className="animate-spin" />{label}</span> }
export function Skeleton({ className = '' }) { return <div aria-hidden="true" className={`skeleton ${className}`} /> }
export function EmptyState({ title = 'No opportunities found', description = 'Try a different search or clear your filters.', action }) {
  return <div className="flex flex-col items-center px-4 py-8 text-center"><Inbox size={27} className="mb-3 text-secondary" />
    <h3>{title}</h3><p className="mt-2 max-w-sm text-sm text-secondary">{description}</p>{action && <div className="mt-4">{action}</div>}</div>
}
export function ErrorState({ onRetry, title = 'Unable to load opportunities', description = 'Illustrative error state. Try the demonstration again.' }) {
  return <div role="alert" className="rounded-lg border border-line p-5">
    <AlertCircle size={22} className="mb-3 text-[var(--error-text)]" /><h3>{title}</h3>
    <p className="mb-4 mt-2 text-sm text-secondary">{description}</p>
    {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
  </div>
}
