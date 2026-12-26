import { useId } from 'react'

export default function Tabs({ tabs, value, onChange, children, label = 'Examples' }) {
  const id = useId()
  return <div>
    <div role="tablist" aria-label={label} className="mb-5 flex overflow-x-auto border-b border-line" onKeyDown={event => {
      const index = tabs.findIndex(tab => tab.id === value)
      const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]
      if (next !== undefined) { event.preventDefault(); onChange(tabs[next].id); event.currentTarget.querySelectorAll('[role="tab"]')[next].focus() }
    }}>
      {tabs.map(tab => <button type="button" key={tab.id} role="tab" id={`${id}-${tab.id}`} aria-selected={value === tab.id}
        aria-controls={`${id}-panel`} tabIndex={value === tab.id ? 0 : -1} className="tab" onClick={() => onChange(tab.id)}>{tab.label}</button>)}
    </div>
    <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${value}`} tabIndex={0}>{children}</div>
  </div>
}
