import { FormField, Input, PasswordInput, Textarea } from '../ui/Forms'

export default function DraftField({ form, name, label, type = 'text', hint, autoComplete }) {
  const Control = type === 'password' ? PasswordInput : type === 'textarea' ? Textarea : Input
  return <FormField label={label} required hint={hint} error={form.errors[name]}>
    {props => <Control {...props} {...(Control === Input ? { type } : {})}
      {...(Control === PasswordInput ? { visibilityLabel: label.toLowerCase() } : {})}
      name={name} autoComplete={autoComplete} value={form.values[name]} disabled={form.busy}
      onChange={event => form.update(name, event.target.value)} />}
  </FormField>
}
