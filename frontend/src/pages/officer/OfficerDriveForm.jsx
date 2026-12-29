import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Display'
import { FormField, Input, Select, Textarea } from '../../components/ui/Forms'
import WorkspacePage from '../../components/shared/WorkspacePage'
import { useDemo } from '../../features/demo/context'
import { departments } from '../../features/officer/import'
import { roles } from '../../features/student/data'

export default function OfficerDriveForm({ drive }) {
  const {state,dispatch} = useDemo()
  const [draft,setDraft] = useState(() => ({
    companyId:drive?.companyId || 'company-1', title:drive?.title || '',
    role:drive?.role || 'Software', location:drive?.location || 'Pune',
    annual:String(drive?.annual || 900000), deadline:drive?.deadline?.slice(0,10) || '2027-02-25',
    cgpa:String(drive?.criteria?.cgpa ?? 7.5), department:drive?.criteria?.departments?.[0] || 'Computer Science',
  }))
  const [reason,setReason] = useState('')
  const [attempted,setAttempted] = useState(false)
  function save(event) {
    event.preventDefault()
    setAttempted(true)
    dispatch({type:'officer/drive/save',actor:'officer',id:drive?.id,reason,
      value:{...draft,annual:draft.annual === '' ? NaN : Number(draft.annual),
        cgpa:draft.cgpa === '' ? NaN : Number(draft.cgpa),
        deadline:`${draft.deadline}T17:00:00+05:30`}})
  }
  return <WorkspacePage title={drive ? `Edit preview · ${drive.title}` : 'Create placement drive'}
    intro="Institution-approved synthetic drive terms. Publishing or revising affects future actions, not historical application snapshots."
    context="Placement operations">
    <Card title={drive ? `Current published version ${drive.version || 1}` : 'New institutional opportunity'}
      description="Only development demo state is updated. Confirm company/terms against institutional authorization outside this workspace.">
      <form noValidate onSubmit={save} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Company">{props => <Select {...props} value={draft.companyId}
            onChange={e=>setDraft({...draft,companyId:e.target.value})}>{state.officer.companies.filter(c=>c.status==='Active').map(company=>
              <option key={company.id} value={company.id}>{company.name}</option>)}</Select>}</FormField>
          <FormField label="Job title">{props => <Input {...props} value={draft.title} maxLength={100}
            onChange={e=>setDraft({...draft,title:e.target.value})}/>}</FormField>
          <FormField label="Role">{props => <Select {...props} value={draft.role}
            onChange={e=>setDraft({...draft,role:e.target.value})}>{Object.keys(roles).map(role=>
              <option key={role}>{role}</option>)}</Select>}</FormField>
          <FormField label="Location">{props => <Input {...props} value={draft.location}
            onChange={e=>setDraft({...draft,location:e.target.value})}/>}</FormField>
          <FormField label="Annual compensation (INR)">{props => <Input {...props} type="number" min="1" step="1" value={draft.annual}
            onChange={e=>setDraft({...draft,annual:e.target.value})}/>}</FormField>
          <FormField label="Applications close (IST)">{props => <Input {...props} type="date" value={draft.deadline}
            onChange={e=>setDraft({...draft,deadline:e.target.value})}/>}</FormField>
          <FormField label="Minimum CGPA">{props => <Input {...props} type="number" min="0" max="10" step=".01" value={draft.cgpa}
            onChange={e=>setDraft({...draft,cgpa:e.target.value})}/>}</FormField>
          <FormField label="Eligible department">{props => <Select {...props} value={draft.department}
            onChange={e=>setDraft({...draft,department:e.target.value})}>{departments.map(item=>
              <option key={item}>{item}</option>)}</Select>}</FormField>
        </div>
        <FormField label="Staff decision reason" hint="Required for creation and each new version.">{props =>
          <Textarea {...props} value={reason} onChange={e=>setReason(e.target.value)}/>}</FormField>
        <p className="text-sm text-secondary">Existing applicants keep their recorded criteria version. Published drive revisions require future service-side review and audit.</p>
        <div className="flex flex-wrap gap-3"><Button type="submit">{drive ? 'Publish revised version' : 'Publish staff drive'}</Button>
          <Link className="text-link self-center" to="/officer/drives">Back to drive directory</Link></div>
        {attempted && <p role="status" className={state.lastResult?.ok ? 'text-success-text' : 'text-error-text'}>{state.lastResult?.message}</p>}
      </form>
    </Card>
    {drive?.revisions?.length > 0 && <Card title="Staff version history"><ol className="list-disc pl-5">
      {drive.revisions.map(entry => <li key={entry.version}>Version {entry.version} · {entry.reason} · {entry.criteriaVersion}</li>)}</ol></Card>}
  </WorkspacePage>
}
