import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from './Button'

export default function DropdownMenu({ label, children, items }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const trigger = useRef(null)
  const id = useId()
  function close() { setOpen(false); trigger.current?.focus() }
  useEffect(() => {
    if (!open) return
    ref.current.querySelector('[role="menuitem"]')?.focus()
    const dismiss = event => { if (!ref.current.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])
  return <div className="relative" ref={ref} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <Button ref={trigger} variant="ghost" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => setOpen(!open)} onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true) } }}>
      {children || label}<ChevronDown size={14} />
    </Button>
    {open && <div id={id} role="menu" aria-label={label} className="absolute right-0 top-full z-50 mt-2 max-h-[min(70dvh,24rem)] w-56 overflow-y-auto rounded-lg border border-line bg-surface-elevated p-1 shadow-[var(--shadow-overlay)]"
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); close(); return }
        const buttons = [...event.currentTarget.querySelectorAll('[role="menuitem"]')]
        const index = buttons.indexOf(document.activeElement)
        const next = { ArrowDown: (index + 1) % buttons.length, ArrowUp: (index - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 }[event.key]
        if (next !== undefined) { event.preventDefault(); buttons[next].focus() }
      }}>
      {items.map(item => <button key={item.label} role="menuitem" type="button" className="flex min-h-11 w-full items-center rounded-md px-3 text-left hover:bg-surface-alt"
        onClick={() => { close(); item.onSelect() }}>{item.label}</button>)}
    </div>}
  </div>
}
