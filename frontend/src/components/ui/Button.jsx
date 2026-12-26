import { LoaderCircle } from 'lucide-react'

export function Button({ variant = 'primary', loading = false, disabled, children, className = '', ...props }) {
  return <button type="button" {...props} disabled={disabled || loading} aria-busy={loading || undefined}
    className={`btn btn-${variant} ${className}`}>
    {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}{children}
  </button>
}

export function IconButton({ label, children, ...props }) {
  return <Button variant="ghost" {...props} aria-label={label} title={label} className="icon-button">{children}</Button>
}
