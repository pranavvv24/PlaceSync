export default function WorkspacePage({ title, intro, context, action, children }) {
  return <div className="space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {context && <p className="eyebrow mb-2">{context}</p>}
        <h1>{title}</h1>
        {intro && <p className="mt-2 max-w-3xl text-muted">{intro}</p>}
      </div>
      {action}
    </header>
    {children}
  </div>
}
