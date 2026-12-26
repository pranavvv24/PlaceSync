import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Checkbox, FormField, Input, PasswordInput, RadioGroup, Select, Switch, Textarea } from '../../components/ui/Forms'
import { useToast } from '../../hooks/useToast'

export default function FormExamples() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState('Hybrid')
  const [reminders, setReminders] = useState(true)
  const notify = useToast()
  function submit(event) {
    event.preventDefault()
    const message = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Enter a valid example email, such as aanya@example.test.'
    setError(message)
    if (message) event.currentTarget.querySelector('[type="email"]').focus()
    else notify('Example validated. Nothing was submitted or saved.')
  }
  return <form noValidate onSubmit={submit} className="grid gap-5 md:grid-cols-2">
    <FormField label="Student name" hint="Use fictional information in this showcase.">{props => <Input {...props} defaultValue="Aanya Shah" autoComplete="off" />}</FormField>
    <FormField label="Email address" required error={error} hint="Try an invalid value to review error feedback.">{props =>
      <Input {...props} type="email" placeholder="aanya@example.test" value={email} onChange={event => { setEmail(event.target.value); setError('') }} autoComplete="off" />}</FormField>
    <FormField label="Example password" hint="Visibility control only. No account is created.">{props => <PasswordInput {...props} autoComplete="new-password" placeholder="Enter a sample password" />}</FormField>
    <FormField label="Department">{props => <Select {...props}><option>Computer Science</option><option>Information Technology</option><option>Electronics</option></Select>}</FormField>
    <FormField label="Verified academic record" hint="Student editing is unavailable.">{props => <Input {...props} value="CGPA 8.4 / 10" disabled />}</FormField>
    <FormField label="Career interests">{props => <Textarea {...props} placeholder="What would you like to learn next?" />}</FormField>
    <div><RadioGroup label="Preferred work mode" value={mode} onChange={setMode} options={['Remote', 'Hybrid', 'On-site']} />
      <Checkbox label="Include internship examples" defaultChecked /></div>
    <div className="space-y-3"><Switch label="Interview reminders" checked={reminders} onChange={setReminders} /><Switch label="Email delivery (planned)" checked={false} disabled onChange={() => {}} /></div>
    <div className="flex flex-wrap items-center gap-3 md:col-span-2"><Button type="submit">Validate example</Button><p className="text-xs text-secondary">Local form validation · No data is transmitted</p></div>
  </form>
}
