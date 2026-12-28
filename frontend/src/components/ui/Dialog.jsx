import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './Button'

export default function Dialog({ open, onClose, title, children, drawer = false }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const element = ref.current
    const previousFocus = document.activeElement
    const overflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [open])
  return <dialog ref={ref} aria-labelledby={id} className={`dialog ${drawer ? 'drawer' : ''}`}
    onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const controls = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]')]
        .filter(element => element.getClientRects().length)
      const first = controls[0]
      const last = controls.at(-1)
      if (!first) { event.preventDefault(); return }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) return
      const rect = event.currentTarget.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose()
    }}>
    <div className="dialog-heading mb-5 flex items-center justify-between gap-3"><h2 id={id} className="!text-lg">{title}</h2><IconButton label="Close dialog" onClick={onClose}><X size={19} /></IconButton></div>
    {open && children}
  </dialog>
}
