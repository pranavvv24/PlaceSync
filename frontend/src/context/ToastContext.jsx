import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { IconButton } from '../components/ui/Button'

import { ToastContext } from './contexts'
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const notify = useCallback(message => {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(null), 7000)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  return <ToastContext.Provider value={notify}>{children}
    <div className="fixed bottom-5 right-5 z-[70] max-w-[calc(100%-40px)]" role="status" aria-label="Toast notification" aria-live="polite">
      {toast && <div className="flex items-center gap-3 rounded-xl border border-line bg-surface py-2 pl-4 pr-1 shadow-[var(--shadow-overlay)]">
        <CheckCircle2 size={18} className="shrink-0 text-brand-text" /><p>{toast}</p>
        <IconButton label="Dismiss notification" onClick={() => { clearTimeout(timer.current); setToast(null) }}><X size={16} /></IconButton>
      </div>}
    </div>
  </ToastContext.Provider>
}
