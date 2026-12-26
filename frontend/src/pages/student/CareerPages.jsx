import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Display'
import { FormField, Input, Select, Textarea, SearchInput } from '../../components/ui/Forms'
import { useToast } from '../../hooks/useToast'
import { useStudent } from '../../features/student/context'
import { academics, catalog, roles } from '../../features/student/data'
import { completeFields, requiredProfile, skillName } from '../../features/student/rules'
import { Choice, Confirm, Page } from '../../features/student/UI'
import { pdfError, profileErrors } from '../../features/student/validation'

const groups = [
  ['Personal information', { name:'Full name', email:'Email', phone:'Phone', location:'Location', summary:'Professional summary' }],
  ['Professional information', { interests:'Career interests', preferredRole:'Preferred role', preferredLocations:'Preferred locations', github:'GitHub', linkedin:'LinkedIn', portfolio:'Portfolio' }],
  ['Additional information', { projects:'Projects', internships:'Internships', certifications:'Certifications', achievements:'Achievements' }],
]
const academicFields = { institution:'Institution', registration:'Registration number', degree:'Degree', department:'Department', year:'Graduation year', cgpa:'CGPA', grade10:'Grade 10 (%)', grade12:'Grade 12 (%)', active:'Active backlogs', past:'Past backlogs' }
export function ProfilePage() {
  const { state, dispatch } = useStudent()
  const notify = useToast()
  const [draft, setDraft] = useState(null)
  const [attempted, setAttempted] = useState(false)
  const errors = attempted && draft ? profileErrors(draft) : {}
  const profile = state.profile
  const labels = Object.assign({}, ...groups.map(([,fields]) => fields))
  function save(e) {
    e.preventDefault()
    setAttempted(true)
    const first = Object.keys(profileErrors(draft))[0]
    if (first) return e.currentTarget.elements.namedItem(first)?.focus()
    dispatch({ type:'profile', value:Object.fromEntries(Object.entries(draft).map(([k,v]) => [k,v.trim()])) })
    setDraft(null)
    notify('Profile updated in the demo.')
  }
  return <Page title="My profile" intro="Use fictional details. Your editable profile is separate from the institution’s verified academic revision.">
    <Card title={`Profile completion · ${completeFields(profile).length}/${requiredProfile.length}`}><p>Checklist: {requiredProfile.map(k => `${labels[k]} (${profile[k].trim() ? 'complete' : 'missing'})`).join(' · ')}</p></Card>
    {!draft && <Button onClick={() => { setAttempted(false); setDraft({...profile}) }}>Edit profile</Button>}
    <form noValidate onSubmit={save} className="space-y-4">{groups.map(([group, fields]) => <Card title={group} key={group}><div className="grid gap-4 sm:grid-cols-2">{Object.entries(fields).map(([key, label]) => {
      if (!draft) return <div key={key}><p className="text-xs text-secondary">{label}</p><p>{profile[key] || 'Not provided'}</p></div>
      const Control = group === 'Additional information' || key === 'summary' ? Textarea : Input
      return <FormField key={key} label={label} error={errors[key]} required={['email','name'].includes(key)}>{props => key === 'preferredRole' ?
        <Select {...props} value={draft[key]} onChange={e => setDraft({...draft,[key]:e.target.value})}>{Object.keys(roles).map(r => <option key={r}>{r}</option>)}</Select> :
        <Control {...props} name={key} value={draft[key]} onChange={e => setDraft({...draft,[key]:e.target.value})} />}</FormField>
    })}</div></Card>)}{draft && <div className="flex gap-3"><Button type="submit">Save profile</Button><Button variant="outline" onClick={() => setDraft(null)}>Cancel edits</Button></div>}</form>
    <Card title="Verified academics"><p className="mb-4 text-muted">Read-only · Corrections require review by authorized institutional staff.</p><dl className="grid gap-4 sm:grid-cols-3">{Object.entries(academicFields).map(([key,label]) => <div key={key}><dt className="text-xs text-secondary">{label}</dt><dd>{academics[key]}</dd></div>)}</dl></Card>
  </Page>
}
const levels = ['Learning','Practising','Confident']
export function SkillsPage() {
  const { state, dispatch } = useStudent()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const notify = useToast()
  const matches = catalog.filter(s => s.name.toLowerCase().includes(query.trim().toLowerCase()) && (category === 'All' || s.category === category))
  function update(skill, value) {
    dispatch({ type:'skill', id:skill.id, value })
    notify(`${skill.name}: ${value || 'removed'} in demo profile.`)
  }
  return <Page title="Skills" intro="Manage self-reported skills and proficiency. These are not verified qualifications.">
    <Card title="My skill set"><p>{Object.keys(state.skills).map(skillName).join(' · ') || 'No skills added yet.'}</p></Card>
    <Card title="Skill catalog"><div className="grid items-end gap-4 sm:grid-cols-2"><SearchInput label="Search skills" placeholder="Search skills" value={query} onChange={e => setQuery(e.target.value)} />
      <Choice label="Skill category" value={category} onChange={setCategory} options={['All', ...new Set(catalog.map(s => s.category))]} /></div>
      <ul className="mt-4 divide-y divide-line">{matches.map(s => <li className="flex flex-wrap items-center justify-between gap-3 py-4" key={s.id}><div><h3>{s.name}</h3><p className="text-xs text-muted">{s.category}</p></div>
        {state.skills[s.id] ? <div className="flex flex-wrap items-end gap-2"><Choice label={`${s.name} proficiency`} value={state.skills[s.id]} options={levels} onChange={v => update(s,v)} />
          <Button variant="ghost" onClick={() => update(s,null)}>Remove {s.name}</Button></div> : <Button variant="outline" onClick={() => update(s,'Learning')}>Add {s.name}</Button>}</li>)}</ul>
      {!matches.length && <p>No catalog skills match this selection.</p>}</Card></Page>
}
export function ResumePage() {
  const { state:{ resume }, dispatch } = useStudent()
  const [error, setError] = useState('')
  const preview = useRef(null)
  const previewLink = useRef(null)
  const generation = useRef(0)
  const notify = useToast()
  useEffect(() => {
    if (!resume) return
    const local = URL.createObjectURL(resume)
    preview.current.data = local
    previewLink.current.href = local
    return () => URL.revokeObjectURL(local)
  }, [resume])
  useEffect(() => () => { generation.current++ }, [])
  async function select(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const version = ++generation.current
    let message
    try { message = await pdfError(file) } catch { message = 'This file could not be read.' }
    if (version !== generation.current) return
    setError(message)
    if (!message) {
      dispatch({ type:'resume', value:file })
      notify('PDF selected locally. Nothing was uploaded.')
    }
  }
  return <Page title="Resume" intro="Select a fictional PDF for this workspace only. Nothing is uploaded or saved in browser storage.">
    <Card title="Current resume">{resume ? <><p>{resume.name} · {Math.ceil(resume.size / 1024)} KiB · PDF</p>
      <object ref={preview} aria-label="Local PDF preview" type="application/pdf" className="my-4 h-96 w-full"><p>Inline preview unavailable.</p></object>
      <a ref={previewLink} className="text-link" target="_blank" rel="noreferrer">Open local PDF preview</a>
      <div className="my-3"><Confirm label="Remove resume" action={{ type:'resume',value:null }} feedback="Local resume removed.">Remove the selected PDF from this workspace?</Confirm></div></> : <p>No resume selected.</p>}
      <FormField label={resume ? 'Replace PDF' : 'Select PDF'} error={error} hint="PDF only · Maximum 5 MiB">{props => <Input {...props} type="file" accept="application/pdf,.pdf" onChange={select} />}</FormField></Card>
    <Card title="Resume checklist"><p>Include a contact email, degree, relevant projects and skills. Review the exported PDF for readable text and working links.</p>
      <p className="mt-3 text-muted">Future storage requires server validation, private files and owner-scoped access. This preview does not score or rank resumes.</p></Card></Page>
}
