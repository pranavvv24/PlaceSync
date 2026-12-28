import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState, StatusBadge } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { FormField, Input, Select, Textarea } from '../../components/ui/Forms'
import WorkspacePage from '../../components/shared/WorkspacePage'
import { useDemo } from '../../features/demo/context'
import { importErrorCsv, importFields, parseStudentCsv, previewStudentImport } from '../../features/officer/import'
import { policies, date } from '../../features/student/data'
import { policyCheck } from '../../features/student/rules'

const page = (title, intro, children) => <WorkspacePage title={title} intro={intro} context="Placement operations">{children}</WorkspacePage>
const feedback = result => result && <p role="status" className={result.ok ? 'text-success-text' : 'text-error-text'}>{result.message}</p>
function downloadCsv(text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url; anchor.download = 'placesync-import-errors.csv'; anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function StudentImport() {
  const { state, dispatch } = useDemo()
  const [parsed, setParsed] = useState(null)
  const [mapping, setMapping] = useState({})
  const [error, setError] = useState('')
  const [result, setResult] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  async function select(event) {
    const file = event.target.files?.[0]
    setParsed(null); setError(''); setResult(''); setConfirmed(false)
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv') || file.size > 1024 * 1024) { setError('Select a CSV file of at most 1 MiB.'); return }
    try {
      const data = parseStudentCsv(await file.text())
      setParsed(data)
      setMapping(Object.fromEntries(importFields.map(field => [field,
        data.headers.findIndex(header => header.toLowerCase().replaceAll(/[\s_-]/g, '') === field.toLowerCase())])))
    } catch (failure) { setError(failure.message) }
  }
  let preview = null
  let previewError = ''
  try { if (parsed) preview = previewStudentImport(parsed, mapping, state.officer.students) }
  catch (failure) { previewError = failure.message }
  const valid = preview?.filter(row => !row.errors.length) || []
  const invalid = preview?.filter(row => row.errors.length) || []
  function commit() {
    // Recheck the current directory and entire selected batch in the domain command.
    const rows = valid
    dispatch({ type: 'officer/import', actor: 'officer', rows })
    setResult(`${rows.length} validated student records submitted for local import; ${invalid.length} invalid rows were skipped.`)
    setParsed(null)
    setConfirmed(true)
  }
  return page('Bulk student import', 'Development-only CSV preview · no file is uploaded, persisted or sent to an institution.',
    <div className="space-y-5">
      <Card title="1 · Select a synthetic CSV" description={`At most 500 rows / 1 MiB. Required: ${importFields.join(', ')}. Departments: Computer Science or Electronics.`}>
        <FormField label="Select student CSV" hint="CSV only · choose fictional records.">{props =>
          <Input {...props} type="file" accept=".csv,text/csv" onChange={select}/>}</FormField>
        {(error || previewError) && <p role="alert" className="mt-3 text-error-text">{error || previewError}</p>}
      </Card>
      {parsed && <Card title="2 · Map columns" description="Every required academic field needs its own source column; duplicate mappings are rejected.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{importFields.map(field =>
          <FormField label={field} key={field}>{props => <Select {...props} value={mapping[field] ?? -1}
            onChange={event => setMapping({ ...mapping, [field]: Number(event.target.value) })}>
            <option value={-1}>Choose CSV column</option>{parsed.headers.map((header, index) => <option key={index} value={index}>{header}</option>)}
          </Select>}</FormField>)}</div>
      </Card>}
      {preview && <Card title="3 · Validate and preview" description={`${valid.length} valid · ${invalid.length} invalid. Invalid rows remain excluded from import.`}>
        <DataTable caption="Import validation preview" rows={preview.map(item => ({ ...item, id: `row-${item.row}`,
          registration: item.value.registration, name: item.value.name, department: item.value.department,
          status: item.errors.length ? item.errors.join('; ') : 'Ready' }))}
          columns={[{ key: 'row', label: 'CSV row' }, { key: 'registration', label: 'Identifier' },
            { key: 'name', label: 'Student' }, { key: 'department', label: 'Department' }, { key: 'status', label: 'Validation' }]}/>
        {invalid.length > 0 && <Button variant="outline" onClick={() => downloadCsv(importErrorCsv(preview))}>Download error report</Button>}
        <div className="mt-4 space-y-3"><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed}
          onChange={event => setConfirmed(event.target.checked)}/>Confirm import of {valid.length} valid records only, without overwriting existing students.</label>
          <Button disabled={!valid.length || !confirmed || !!result} onClick={commit}>Import valid records</Button>
        </div>
      </Card>}
      {result && <Card title="Import result summary"><p role="status">{state.lastResult?.message || result} {result}</p>
        <Link className="text-link" to="/officer/students">Open student directory</Link></Card>}
    </div>)
}

export function Policies() {
  const { state, dispatch } = useDemo()
  const [id, setId] = useState('')
  const [title, setTitle] = useState('')
  const [mode, setMode] = useState('higher')
  const [exceptionReason, setExceptionReason] = useState('')
  const [message, setMessage] = useState('')
  const officer = state.officer
  const active = officer.policies.find(policy => policy.id === officer.activePolicyId)
  const drafts = officer.policies.filter(policy => policy.status === 'Draft')
  function choose(value) {
    const draft = drafts.find(policy => policy.id === value)
    setId(value); setTitle(draft?.title || ''); setMode(draft?.mode || 'higher')
    setExceptionReason(draft?.exceptionReason || ''); setMessage('')
  }
  function send(action) {
    dispatch({ ...action, actor: 'officer' })
    setMessage(action.type === 'officer/policy/activate' ? 'Activation requested.' : 'Draft submitted for validation.')
  }
  return page('Placement policies', 'Fictional institutional demonstration rules · draft revisions do not affect the active policy.',
    <div className="space-y-5">
      <Card title="Active synthetic policy"><p className="font-medium">{active.title} · version {active.version}</p>
        <p>{policies[active.mode]}</p><p className="text-sm text-secondary">Only future applications and decisions use a newly activated rule; prior outcomes stay recorded.</p></Card>
      <Card title="Policy draft and preview" description="Choose one established policy preset; only an officer demo command can activate a validated draft.">
        <div className="grid gap-3 sm:grid-cols-2"><FormField label="Existing draft">{props =>
          <Select {...props} value={id} onChange={event => choose(event.target.value)}><option value="">New policy draft</option>{drafts.map(draft =>
            <option key={draft.id} value={draft.id}>Version {draft.version} · {draft.title}</option>)}</Select>}</FormField>
          <FormField label="Policy title">{props => <Input {...props} maxLength={100} value={title} onChange={event => setTitle(event.target.value)}/>}</FormField>
          <FormField label="Rule preset">{props => <Select {...props} value={mode} onChange={event => setMode(event.target.value)}>
            {Object.entries(policies).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</Select>}</FormField>
          <FormField label="Dream exception explanation" hint="Required only for the dream-drive exception.">{props =>
            <Input {...props} value={exceptionReason} onChange={event => setExceptionReason(event.target.value)}/>}</FormField></div>
        <p role="status" className="mt-4 text-sm">Preview: {policies[mode]} · with one accepted ₹9.00 LPA offer, a fictional ₹13.50 LPA dream drive is {policyCheck(mode, [900000], { annual: 1350000, dream: true }).pass ? 'permitted' : 'restricted'}. Active rule remains {policies[active.mode]}.</p>
        <div className="mt-4 flex flex-wrap gap-3"><Button onClick={() => send({ type:'officer/policy/draft', id, value:{title, mode, exceptionReason} })}>Save policy draft</Button>
          <Button variant="outline" disabled={!id || !drafts.some(draft => draft.id === id)} onClick={() =>
            send({ type:'officer/policy/activate', id })}>Activate selected draft</Button></div>
        {message && feedback(state.lastResult)}
      </Card>
      <Card title="Policy version history"><DataTable caption="Synthetic policy versions" rows={officer.policies}
        columns={[{ key:'version', label:'Version' }, { key:'title', label:'Policy' },
          { key:'mode', label:'Rule', render: row => policies[row.mode] },
          { key:'status', label:'Status', render: row => <StatusBadge>{row.status}</StatusBadge> },
          { key:'activatedAt', label:'Activated', render: row => row.activatedAt ? `${date(row.activatedAt, true)} IST` : 'Not active' }]}/></Card>
    </div>)
}

export function Announcements() {
  const { state, dispatch } = useDemo()
  const [id, setId] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [audience, setAudience] = useState('Students')
  const [message, setMessage] = useState('')
  const items = state.officer.announcements
  function choose(value) {
    const item = items.find(entry => entry.id === value && entry.status === 'Draft')
    setId(value); setTitle(item?.title || ''); setContent(item?.content || '')
    setAudience(item?.audience || 'Students'); setMessage('')
  }
  function send(type) {
    dispatch({ type, actor:'officer', id, value:{title, content, audience} })
    setMessage(type === 'officer/announcement/draft' ? 'Draft submitted.' : 'Publication requested.')
  }
  return page('Announcements', 'Compose a synthetic institutional notice; publication delivers only to the selected local audience.',
    <div className="space-y-5"><Card title="Announcement draft">
      <div className="grid gap-3 sm:grid-cols-2"><FormField label="Edit existing draft">{props =>
        <Select {...props} value={id} onChange={event => choose(event.target.value)}><option value="">New announcement</option>
          {items.filter(item => item.status === 'Draft').map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</Select>}</FormField>
        <FormField label="Audience">{props => <Select {...props} value={audience} onChange={event => setAudience(event.target.value)}>
          {['Students','Recruiters','Both'].map(value => <option key={value}>{value}</option>)}</Select>}</FormField>
        <FormField label="Title">{props => <Input {...props} maxLength={120} value={title} onChange={event => setTitle(event.target.value)}/>}</FormField>
        <FormField label="Content">{props => <Textarea {...props} maxLength={2000} value={content} onChange={event => setContent(event.target.value)}/>}</FormField></div>
      <p className="my-3 text-sm text-secondary">Preview for {audience}: {title || 'Untitled'} — {content || 'No content yet.'} Drafts do not create notifications; no email or push delivery exists.</p>
      <div className="flex flex-wrap gap-3"><Button onClick={() => send('officer/announcement/draft')}>Save announcement draft</Button>
        <Button variant="outline" disabled={!id || !items.some(item => item.id === id && item.status === 'Draft')}
          onClick={() => send('officer/announcement/publish')}>Publish selected draft</Button></div>
      {message && feedback(state.lastResult)}
    </Card>
    <Card title="Announcement history">{items.length ? <DataTable caption="Announcement history" rows={items}
      columns={[{ key:'title', label:'Title' }, { key:'audience', label:'Audience' }, { key:'content', label:'Content' },
        { key:'status', label:'Status', render: item => <StatusBadge>{item.status}</StatusBadge> },
        { key:'publishedAt', label:'Published', render: item => item.publishedAt ? `${date(item.publishedAt, true)} IST` : 'Draft' }]}/> :
      <EmptyState title="No announcements yet" description="Save a draft to start a local publication workflow."/>}</Card></div>)
}
