import { Link } from 'react-router-dom'

// Presentation only: callers decide which actions and events their role may see.
export function DashboardActionList({ items, empty = 'No pending tasks in this session.' }) {
  if (!items.length) return <p className="text-sm text-secondary">{empty}</p>
  return <ul className="divide-y divide-line text-sm">{items.map(({ to, label, context }) =>
    <li key={`${to}:${label}`} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
      <Link className="text-link" to={to}>{label}</Link>
      <span className="text-secondary">{context}</span>
    </li>)}</ul>
}

export function DashboardActivityList({ items, empty }) {
  if (!items.length) return <p className="text-sm text-secondary">{empty}</p>
  return <ol className="divide-y divide-line text-sm">{items.map(({ id, label, action, targetId, at }) =>
    <li key={id} className="py-3">
      <p className="font-medium break-words">{label || <>{action.replaceAll('/', ' · ')} · {targetId}</>}</p>
      <p className="mt-1 text-secondary">{at}</p>
    </li>)}</ol>
}
