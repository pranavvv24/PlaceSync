import { useId, useState } from 'react'
import { Eye, EyeOff, Search, X } from 'lucide-react'

export function FormField({ label, hint, error, required, children }) {
  const id = useId()
  return <div className="space-y-2">
    <label htmlFor={id} className="block text-[length:var(--text-label)] font-medium">{label}{required && <span className="text-secondary"> (required)</span>}</label>
    {children({ id, required, 'aria-invalid': !!error, 'aria-describedby': error || hint ? `${id}-message` : undefined })}
    {(error || hint) && <p id={`${id}-message`} className={`text-xs leading-relaxed ${error ? 'text-[var(--error-text)]' : 'text-secondary'}`}>{error || hint}</p>}
  </div>
}
export function Input({ className = '', ...props }) { return <input {...props} className={`field ${className}`} /> }
export function Textarea(props) { return <textarea rows={3} {...props} className="field resize-y" /> }
export function Select({ children, ...props }) { return <select {...props} className="field">{children}</select> }
export function PasswordInput({ visibilityLabel = 'password', ...props }) {
  const [visible, setVisible] = useState(false)
  return <div className="relative">
    <Input {...props} type={visible ? 'text' : 'password'} className="pr-12" />
    <button type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${visibilityLabel}`} aria-pressed={visible}
      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-secondary" onClick={() => setVisible(!visible)}>
      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  </div>
}
export function SearchInput({ value, onChange, label = 'Search', ...props }) {
  return <div className="relative">
    <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-secondary" />
    <Input {...props} type="search" aria-label={label} value={value} onChange={onChange} className="pl-10 pr-11 [&::-webkit-search-cancel-button]:hidden" />
    {value && <button type="button" aria-label="Clear search" onClick={() => onChange({ target: { value: '' } })}
      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center"><X size={16} /></button>}
  </div>
}
export function Checkbox({ label, ...props }) {
  return <label className="flex min-h-11 cursor-pointer items-center gap-3">
    <input type="checkbox" {...props} className="size-4 accent-primary" /><span>{label}</span>
  </label>
}
export function RadioGroup({ label, options, value, onChange }) {
  const name = useId()
  return <fieldset><legend className="mb-1 font-medium">{label}</legend>
    <div className="flex flex-wrap gap-x-5">{options.map(option =>
      <label key={option} className="flex min-h-11 items-center gap-2">
        <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} className="accent-primary" />{option}
      </label>)}</div>
  </fieldset>
}
export function Switch({ label, checked, onChange, disabled }) {
  return <div className="flex min-h-11 items-center justify-between gap-4">
    <span>{label}</span>
    <button type="button" role="switch" aria-label={label} aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
      className={`flex h-7 w-12 shrink-0 items-center rounded-full border p-1 ${checked ? 'border-primary bg-primary' : 'border-[var(--control-border)] bg-surface-alt'}`}>
      <span className={`size-4 rounded-full ${checked ? 'translate-x-5 bg-white' : 'bg-muted'} transition-transform`} />
    </button>
  </div>
}
