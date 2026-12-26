import { Button } from '../../components/ui/Button'

export default function PreviewForm({ form, action, children }) {
  return <form onSubmit={form.submit} noValidate className="space-y-4">
    {children}
    <Button type="submit" loading={form.busy}>{form.busy ? 'Checking draft…' : action}</Button>
    <p role="status" className="form-feedback">{form.feedback}</p>
  </form>
}
