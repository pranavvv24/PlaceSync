const labels = {
  running: 'Running', connected: 'Connected', checking: 'Checking…',
  timeout: 'Timed out', offline: 'Unable to connect', unexpected: 'Unexpected response',
}

export default function Status({ state }) {
  const color = ['connected', 'running'].includes(state)
    ? 'bg-success' : state === 'checking' ? 'bg-warning' : 'bg-error'
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium">
      <span aria-hidden="true" className={`size-2 rounded-full ${color}`} />
      {labels[state]}
    </span>
  )
}
