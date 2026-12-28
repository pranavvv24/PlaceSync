import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import Dialog from '../../components/ui/Dialog'
import { FormField, Select } from '../../components/ui/Forms'
import { DataTable } from '../../components/ui/DataTable'
import { StatusBadge } from '../../components/ui/Display'
import { useToast } from '../../hooks/useToast'
import { useStudent } from './context'
import { academicChecks } from './rules'
import WorkspacePage from '../../components/shared/WorkspacePage'

export function Page({ title, intro, children }) {
  return <WorkspacePage title={title} intro={intro} context="Student workspace">{children}</WorkspacePage>
}
export function Choice({ label, value, options, onChange }) {
  return <FormField label={label}>{props => <Select {...props} value={value} onChange={e => onChange(e.target.value)}>{options.map(option => {
      const [key, text] = Array.isArray(option) ? option : [option, option]
      return <option key={key} value={key}>{text}</option>
    })}</Select>}</FormField>
}
export function StudentLink({ path, children }) {
  return <Link className="text-link" to={`/student/${path}`}>{children}</Link>
}
export function Missing({ title = 'Page not found', path = 'dashboard' }) {
  return <Page title={title} intro="This record or page does not exist in this demonstration."><StudentLink path={path}>Return to {path}</StudentLink></Page>
}
export function Confirm({ label, action, feedback, children, disabled }) {
  const [open, setOpen] = useState(false)
  const { dispatch } = useStudent()
  const notify = useToast()
  return <><Button variant="outline" disabled={disabled} onClick={() => setOpen(true)}>{label}</Button>
    <Dialog open={open} title={label} onClose={() => setOpen(false)}><div className="space-y-4">{children}
      <p className="text-muted">This changes only the local demonstration.</p><div className="flex flex-wrap gap-2">
        <Button onClick={() => { dispatch(action); setOpen(false); notify(feedback) }}>Confirm demo action</Button><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div></div></Dialog></>
}
export function Criteria({ record, drive }) {
  return <DataTable caption="Academic eligibility reasons" columns={[
    { key: 'label', label: 'Criterion' }, { key: 'required', label: 'Requirement' }, { key: 'value', label: 'Student value', render: row => row.label === 'Verification' ? row.value === 'true' ? 'Verified' : 'Not verified' : row.value },
    { key: 'reason', label: 'Result', render: row => <><StatusBadge tone={row.pass ? 'success' : 'warning'}>{row.pass ? 'Pass' : 'Not met'}</StatusBadge> {row.reason}</> },
  ]} rows={academicChecks(record, drive.criteria).map(row => ({ ...row, id: row.label }))} />
}
