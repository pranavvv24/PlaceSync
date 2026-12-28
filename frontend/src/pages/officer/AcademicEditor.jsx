import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card, StatusBadge } from '../../components/ui/Display'
import { FormField, Input, Select, Textarea } from '../../components/ui/Forms'
import { useDemo } from '../../features/demo/context'
import { departments } from '../../features/officer/import'
import { date } from '../../features/student/data'

const fields = [['department', 'Department'], ['year', 'Graduation year'], ['degree', 'Degree'],
  ['cgpa', 'CGPA'], ['grade10', 'Grade 10 (%)'], ['grade12', 'Grade 12 (%)'],
  ['active', 'Active backlogs'], ['past', 'Past backlogs']]
const numeric = new Set(['year', 'cgpa', 'grade10', 'grade12', 'active', 'past'])

export default function AcademicEditor({ student }) {
  const { state, dispatch } = useDemo()
  const [draft, setDraft] = useState(() => Object.fromEntries(fields.map(([key]) => [key, String(student[key] ?? '')])))
  const [reason, setReason] = useState('')
  const [attempted, setAttempted] = useState(false)
  function send(type) {
    setAttempted(true)
    dispatch({ type, actor: 'officer', id: student.id, reason,
      value: Object.fromEntries(fields.map(([key]) => [key, numeric.has(key) && draft[key].trim() !== '' ? Number(draft[key]) : draft[key]])) })
  }
  return <div className="space-y-5">
    <Card title="Academic correction and verification" description="Institution-controlled local revision; evidence must be checked outside this synthetic demo. Changes are pending until separately verified.">
      <p className="mb-3">Revision {student.revision} · <StatusBadge tone={student.verification === 'Verified' ? 'success' : 'warning'}>{student.verification}</StatusBadge>
        {student.correctionReason && <span className="ml-2 text-sm">Correction requested: {student.correctionReason}</span>}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{fields.map(([key, label]) =>
        <FormField key={key} label={label}>{props => key === 'department' ?
          <Select {...props} value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })}>
            {departments.map(department => <option key={department}>{department}</option>)}</Select> :
          <Input {...props} type={numeric.has(key) ? 'number' : 'text'} min={numeric.has(key) ? 0 : undefined}
            max={key === 'cgpa' ? 10 : ['grade10', 'grade12'].includes(key) ? 100 : undefined}
            step={key === 'cgpa' || key.startsWith('grade') ? '.01' : '1'} value={draft[key]}
            onChange={event => setDraft({ ...draft, [key]: event.target.value })}/>}</FormField>)}</div>
      <div className="mt-3 max-w-2xl"><FormField label="Decision reason" hint="Required for an update or correction request.">{props =>
        <Textarea {...props} value={reason} onChange={event => setReason(event.target.value)}/>}</FormField></div>
      <div className="mt-4 flex flex-wrap gap-3"><Button variant="outline" onClick={() => send('officer/academic/update')}>Save academic revision</Button>
        <Button variant="outline" onClick={() => send('officer/academic/correction')}>Request correction</Button>
        <Button disabled={student.verification === 'Verified' || student.verification === 'Correction required'}
          onClick={() => send('officer/academic/verify')}>Verify {student.name}</Button></div>
      {attempted && <p role="status" className={state.lastResult?.ok ? 'mt-3 text-success-text' : 'mt-3 text-error-text'}>{state.lastResult?.message}</p>}
      <p className="mt-3 text-sm text-secondary">Prior applications, offers and interview decisions remain on record. New applications use only the current verified revision.</p>
    </Card>
    <Card title="Academic update history"><ol className="space-y-2">{student.history?.length ?
      student.history.map((entry, index) => <li key={`${entry.at}-${index}`} className="border-l-2 border-line pl-3">
        {entry.label} · {date(entry.at, true)} IST{entry.reason && ` · ${entry.reason}`}</li>) :
      <li>No changes recorded in this session.</li>}</ol></Card>
  </div>
}
