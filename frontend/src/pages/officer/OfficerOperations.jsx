import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, MetricCard, BentoGrid, StatusBadge } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { Button } from '../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../components/ui/Forms'
import { useDemo } from '../../features/demo/context'
import { date, driveById, lpa } from '../../features/student/data'
import { officerMetrics } from '../../features/recruiter/commands'
import WorkspacePage from '../../components/shared/WorkspacePage'

function Page({title,children}) { return <WorkspacePage title={title} context="Placement operations" intro="Shared synthetic records; decisions and permissions require future server enforcement.">{children}</WorkspacePage> }
function StaffActions({state,dispatch,route}) {
  const active=state.student.applications.filter(a=>a.status==='Active' &&
    state.officer.students.some(s=>s.id===a.studentId && !s.archived) &&
    state.student.drives.some(d=>d.id===a.driveId && (!d.institutionId || d.institutionId==='institution-lantern')))
  const [applicationId,setApplicationId]=useState(active[0]?.id || '')
  const [reason,setReason]=useState('')
  const [time,setTime]=useState('2027-02-18T11:00')
  const [duration,setDuration]=useState('60')
  const [interviewer,setInterviewer]=useState('officer-interviewer-01')
  const [attempted,setAttempted]=useState(false)
  function send() {
    setAttempted(true)
    dispatch({type:route==='interviews' ? 'officer/interview/schedule' : 'officer/recruitment/advance',
      actor:'officer',applicationId,reason,at:`${time}+05:30`,duration:Number(duration),interviewerId:interviewer})
  }
  return <Card title={route==='interviews'?'Schedule institution interview':'Advance institutional recruitment stage'}
    description="Officer-only local decision. A reason is recorded; existing applications, appointments and offers are not silently rewritten.">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <FormField label="Active student application">{props=><Select {...props} value={applicationId}
        onChange={event=>setApplicationId(event.target.value)}><option value="">Choose application</option>{active.map(app=>
          <option key={app.id} value={app.id}>{app.id} · {state.student.drives.find(d=>d.id===app.driveId)?.title}</option>)}</Select>}</FormField>
      {route==='interviews' && <>
        <FormField label="Interview starts (IST)">{props=><Input {...props} type="datetime-local" value={time}
          onChange={event=>setTime(event.target.value)}/>}</FormField>
        <FormField label="Duration (minutes)">{props=><Input {...props} type="number" min="15" max="480" value={duration}
          onChange={event=>setDuration(event.target.value)}/>}</FormField>
        <FormField label="Interviewer identifier">{props=><Input {...props} value={interviewer}
          onChange={event=>setInterviewer(event.target.value)}/>}</FormField>
      </>}
    </div>
    <div className="my-3 max-w-2xl"><FormField label="Staff decision reason">{props=>
      <Textarea {...props} value={reason} onChange={event=>setReason(event.target.value)}/>}</FormField></div>
    <Button disabled={!active.length} onClick={send}>{route==='interviews'?'Schedule institution interview':'Advance reviewed stage'}</Button>
    {attempted && <p role="status" className={state.lastResult?.ok?'mt-3 text-success-text':'mt-3 text-error-text'}>{state.lastResult?.message}</p>}
  </Card>
}
export default function OfficerOperations({route}) {
  const {state,dispatch}=useDemo()
  const apps=state.student.applications
  const resolve = id => state.student.drives.find(d=>d.id===id) || driveById(id)
  if(route==='applications'||route==='recruitment') return <Page title={route==='applications'?'Applications':'Recruitment tracking'}>
    <Card title={route === 'recruitment' ? 'Recruitment stages and applications' : 'Current student recruitment'} description="Named stages come from each drive. Officers can advance a reviewed active application with a recorded reason.">
      <DataTable caption="Institutional applications" rows={apps.map(a=>({id:a.id,drive:resolve(a.driveId)?.title || a.driveId,stage:resolve(a.driveId)?.rounds?.[a.stage] || 'Not available',status:a.status,shortlisted:a.shortlisted?'Yes':'No',history:a.history.at(-1)?.label || 'Submitted'}))}
        columns={[{key:'id',label:'Application',render:a=><Link className="text-link" to={`/student/applications/${a.id}`}>{a.id}</Link>},
          {key:'drive',label:'Drive'},{key:'stage',label:'Current stage'},{key:'status',label:'Status',render:a=><StatusBadge>{a.status}</StatusBadge>},{key:'shortlisted',label:'Shortlisted'},{key:'history',label:'Latest activity'}]}/>
    </Card>{route==='recruitment' && <StaffActions state={state} dispatch={dispatch} route={route}/>}<Card title="Recruiter activity">{state.recruiter.activity.length?state.recruiter.activity.map(a=><p key={a.id} className="border-b border-line py-2">{a.action} · {a.targetId} · {date(a.at,true)} IST</p>):'No recruiter actions yet.'}</Card>
  </Page>
   if(route==='interviews') return <Page title="Interview scheduling"><Card title="All scheduled student appointments" description="Recruiter and officer appointments share the same candidate/interviewer conflict rules. Time is shown in IST.">
    <DataTable caption="Interviews" rows={state.student.interviews.map(i=>({id:i.id,applicationId:i.applicationId,time:date(i.at,true),status:i.status,venue:i.venue}))}
       columns={[{key:'time',label:'Time (IST)'},{key:'applicationId',label:'Application'},{key:'status',label:'Status',render:i=><StatusBadge>{i.status}</StatusBadge>},{key:'venue',label:'Venue'}]}/></Card>
       <StaffActions state={state} dispatch={dispatch} route={route}/></Page>
   if(route==='offers') {
    const metrics=officerMetrics(state)
    return <Page title="Offer management">
      <BentoGrid><MetricCard className="lg:col-span-4" label="Offers issued" value={metrics.offers} note="All received offers, including decided"/><MetricCard className="lg:col-span-4" label="Unique recipients" value={metrics.uniqueRecipients} note="Distinct students"/><MetricCard className="lg:col-span-4" label="Students placed" value={metrics.placed} note="Students with accepted offers"/></BentoGrid>
      <Card title="Offer responses" description="Students decide their own offers; officers cannot accept or decline on their behalf."><DataTable caption="Offer responses" rows={state.student.offers.map(o=>({id:o.id,applicationId:o.applicationId,amount:lpa(o.fixed+o.variable),status:o.status}))}
        columns={[{key:'applicationId',label:'Application'},{key:'amount',label:'Annual compensation (LPA)'},{key:'status',label:'Student response',render:o=><StatusBadge>{o.status}</StatusBadge>}]}/></Card>
    </Page>
  }
  return null
}
