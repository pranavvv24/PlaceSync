import { useState } from 'react'
import { createPortal } from 'react-dom'

export default function Tooltip({ label, children }) {
  const [position, setPosition] = useState(null)
  function show(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    setPosition({ left: Math.min(rect.right + 10, window.innerWidth - 210), top: rect.top + rect.height / 2 })
  }
  return <span className="relative block" onMouseEnter={show} onMouseLeave={() => setPosition(null)}
    onFocus={show} onBlur={() => setPosition(null)} onKeyDown={event => { if (event.key === 'Escape') setPosition(null) }}>
    {children}{position && createPortal(<span role="tooltip" className="tooltip-text !fixed" style={position}>{label}</span>, document.body)}
  </span>
}
