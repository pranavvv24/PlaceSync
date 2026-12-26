import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState, StatusBadge } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { FormField, Input, Select, Textarea } from '../../components/ui/Forms'
import { useRecruiter } from '../../features/recruiter/context'
import { useCommand } from '../../features/recruiter/useCommand'
import { date, driveById, lpa } from '../../features/student/data'
import { recruiterMetrics } from '../../features/recruiter/commands'

function Page({title,children,intro}) { return <div className="space-y-6"><header><p className="eyebrow mb-2">Recruiter operations</p><h1>{title}</h1><p className="mt-2 max-w-3xl text-muted">{intro}</p></header>{children}</div> }
function Field({label,value,onChange,type='text'}) { return <FormField label={label}>{props => <Input {...props} type={type} value={value} onChange={e=>onChange(e.target.value)}/>}</FormField> }
function Feedback({value}) { return value && <p role="status" className="text-sm">{value}</p> }
function AppSelect({applications,value,onChange}) { return <FormField label="Application">{props => <Select {...props} value={value} onChange={e=>onChange(e.target.value)}>{applications.map(a=><option key={a.id} value={a.id}>{a.id} · {driveById(a.driveId)?.title || a.driveId}</option>)}</Select>}</FormField> }
function Participation() {
  const {recruiter}=useRecruiter(), {submit,feedback}=useCommand()
  const [purpose,setPurpose]=useState('Campus recruitment for technical roles')
  return <Page title="Institutional participation" intro="Request institutional review. Recruiters cannot approve their own requests.">
    <Card title="Relationships">{recruiter.institutions.map(i=><p key={i.id} className="py-2">{i.name} · <StatusBadge>{i.status}</StatusBadge> {i.reason}</p>)}</Card>
    <Card title="Request another fictional institution"><Field label="Recruitment purpose" value={purpose} onChange={setPurpose}/>
      <Button className="mt-4" onClick={()=>submit({type:'participation/request',institutionId:'institution-new',name:'Fictional North Campus',purpose})}>Request participation</Button>
      <Feedback value={feedback}/></Card>
  </Page>
}
function CreateDrive() {
  const {recruiter}=useRecruiter(), {submit,feedback}=useCommand()
  const [title,setTitle]=useState(''), [annual,setAnnual]=useState('900000')
  const [created,setCreated]=useState('')
  return <Page title="Create placement drive" intro="A draft is not student-visible. An officer must approve and publish the submitted version.">
    <Card title="Opportunity"><div className="grid gap-4 sm:grid-cols-2">
      <FormField label="Approved institution">{props => <Select {...props} disabled><option>Lantern Vale Institute</option></Select>}</FormField>
      <Field label="Job title" value={title} onChange={setTitle}/>
      <Field label="Annual compensation (INR)" type="number" value={annual} onChange={setAnnual}/>
    </div><div className="mt-4 flex flex-wrap gap-3">
      <Button onClick={()=>{const result=submit({type:'drive/createDraft',title,annual});if(result.ok)setCreated(result.entityId)}}>Save draft</Button>
      {created && recruiter.drives.find(d=>d.id===created)?.status==='Draft' && <Button variant="outline" onClick={()=>submit({type:'drive/submitForApproval',driveId:created})}>Submit for officer approval</Button>}
    </div><Feedback value={feedback}/>{created && <Link className="text-link" to={`/recruiter/drives/${created}`}>View new drive</Link>}</Card>
  </Page>
}
function Shortlists({pipeline=false}) {
  const {applications,drives}=useRecruiter(), {submit,feedback}=useCommand()
  const rows=applications.map(a=>({id:a.id,drive:drives.find(d=>d.id===a.driveId)?.title || a.driveId,status:a.status,stage:a.stage,shortlisted:!!a.shortlisted,selected:!!a.selected}))
  const [selected,setSelected]=useState([])
  const [reason,setReason]=useState('')
  return <Page title={pipeline?'Recruitment pipeline':'Shortlists'} intro="Only applications on assigned company drives are shown. Changes update the student's timeline.">
    <Card><DataTable caption={pipeline?'Recruitment pipeline':'Shortlist decisions'} rows={rows} columns={[
      {key:'id',label:'Application',render:a=><Link className="text-link" to={`/recruiter/applicants/${a.id}`}>{a.id}</Link>},
      {key:'drive',label:'Drive'},{key:'status',label:'Status'},{key:'stage',label:'Stage'},{key:'shortlisted',label:'Shortlisted',render:a=>a.shortlisted?'Yes':'No'},
      {key:'actions',label:'Actions',render:a=><div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={a.status!=='Active'} onClick={()=>submit({type:a.shortlisted?'application/removeShortlist':'application/shortlist',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id})}>{a.shortlisted?'Remove shortlist':'Shortlist'}</Button>
        {pipeline && <Button variant="outline" disabled={a.status!=='Active'} onClick={()=>submit({type:'application/advance',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id})}>Advance</Button>}
        {pipeline && <Button variant="outline" disabled={a.status!=='Active'} onClick={()=>submit({type:'application/select',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id})}>Select</Button>}
        {pipeline && <Button variant="outline" disabled={a.status!=='Active'||reason.trim().length<3} onClick={()=>submit({type:'application/reject',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id,reason})}>Reject with reason</Button>}
      </div>},
    ]}/><Feedback value={feedback}/></Card>
    {pipeline && <Card title="Bulk advance selected applications"><div className="max-w-lg mb-4"><Field label="Rejection reason" value={reason} onChange={setReason}/></div><div className="space-y-2">{rows.filter(a=>a.status==='Active').map(a=><label className="flex gap-2" key={a.id}><input type="checkbox" checked={selected.includes(a.id)} onChange={e=>setSelected(e.target.checked?[...selected,a.id]:selected.filter(id=>id!==a.id))}/>{a.id}</label>)}</div>
      <Button className="mt-4" disabled={!selected.length} onClick={()=>{if(submit({type:'application/bulkAdvance',applicationIds:selected}).ok)setSelected([])}}>Advance {selected.length} selected</Button></Card>}
  </Page>
}
function Assessments() {
  const {recruiter,applications,drives}=useRecruiter(), {submit,feedback}=useCommand()
  const [title,setTitle]=useState('Technical assessment'), [max,setMax]=useState('100'), [passing,setPassing]=useState('60')
  const [driveId,setDriveId]=useState('quay-platform')
  const [assessmentId,setAssessmentId]=useState(''), [applicationId,setApplicationId]=useState(applications[0]?.id||''), [score,setScore]=useState('')
  const selected=recruiter.assessments.find(a=>a.id===assessmentId)
  return <Page title="Assessments" intro="Assessment thresholds inform human review; they never automatically reject or select candidates.">
    <Card title="Schedule assessment"><div className="grid gap-4 sm:grid-cols-3">
      <FormField label="Assessment drive">{props=><Select {...props} value={driveId} onChange={e=>setDriveId(e.target.value)}>
        {drives.filter(d=>d.status==='Published').map(d=><option key={d.id} value={d.id}>{d.title}</option>)}
      </Select>}</FormField>
      <Field label="Title" value={title} onChange={setTitle}/><Field label="Maximum marks" type="number" value={max} onChange={setMax}/><Field label="Passing marks" type="number" value={passing} onChange={setPassing}/></div>
      <Button className="mt-4" onClick={()=>{const result=submit({type:'assessment/create',driveId,title,maximum:max,passing});if(result.ok){setAssessmentId(result.entityId);setApplicationId(applications.find(a=>a.driveId===driveId)?.id||'')}}}>Create assessment</Button></Card>
    <Card title="Candidate results">{recruiter.assessments.length?<><FormField label="Assessment">{props=><Select {...props} value={assessmentId} onChange={e=>setAssessmentId(e.target.value)}><option value="">Select assessment</option>{recruiter.assessments.map(a=><option key={a.id} value={a.id}>{a.title} · {a.status}</option>)}</Select>}</FormField>
      {selected && <div className="mt-4 space-y-4"><AppSelect applications={applications.filter(a=>a.driveId===selected.driveId)} value={applicationId} onChange={setApplicationId}/>
        <Button variant="outline" onClick={()=>submit({type:'assessment/assign',assessmentId,applicationId})}>Assign candidate</Button>
        <Button variant="outline" onClick={()=>submit({type:'assessment/attendance',assessmentId,applicationId,present:true})}>Mark attended</Button>
        <Field label="Score" value={score} onChange={setScore} type="number"/>
        <Button onClick={()=>submit({type:'assessment/result',assessmentId,applicationId,score})}>Record result</Button>
        <Button variant="outline" onClick={()=>submit({type:'assessment/complete',assessmentId})}>Complete assessment</Button></div>}
      </>:<EmptyState title="No assessments" description="Create an assessment for an assigned published drive."/>}
      <Feedback value={feedback}/>{recruiter.assessmentResults.map(result=><p key={result.id}>{result.applicationId}: {result.score}/{result.maximum} · {result.outcome}</p>)}</Card>
  </Page>
}
function Interviews() {
  const {applications,state}=useRecruiter(), {submit,feedback}=useCommand()
  const [applicationId,setApplicationId]=useState(applications[0]?.id||''), [at,setAt]=useState('2027-02-20T10:00:00+05:30')
  const [duration,setDuration]=useState('60'), [interviewerId,setInterviewerId]=useState('recruiter-lumen-01')
  const records=state.student.interviews.filter(i=>applications.some(a=>a.id===i.applicationId))
  return <Page title="Interview scheduling" intro="Appointments share the student calendar. Overlapping candidate or interviewer slots are rejected; adjacent slots are permitted.">
    <Card title="Schedule interview"><div className="grid gap-4 sm:grid-cols-2">
      <AppSelect applications={applications} value={applicationId} onChange={setApplicationId}/>
      <Field label="Start time (ISO with IST offset)" value={at} onChange={setAt}/>
      <Field label="Duration (minutes)" type="number" value={duration} onChange={setDuration}/>
      <Field label="Interviewer ID" value={interviewerId} onChange={setInterviewerId}/>
    </div><Button className="mt-4" onClick={()=>submit({type:'interview/schedule',applicationId,at,duration,interviewerId})}>Schedule interview</Button><Feedback value={feedback}/></Card>
    <Card title="Assigned interviews">{records.map(i=><div className="border-b border-line py-3" key={i.id}><p>{i.applicationId} · {date(i.at,true)} IST · {i.status}</p>
      {i.status==='Scheduled' && <div className="mt-2 flex flex-wrap gap-2"><Button variant="outline" onClick={()=>submit({type:'interview/reschedule',interviewId:i.id,applicationId:i.applicationId,at,duration,interviewerId})}>Reschedule to entered time</Button>
        <Button variant="outline" onClick={()=>submit({type:'interview/complete',interviewId:i.id,attended:true})}>Complete · attended</Button>
        <Button variant="outline" onClick={()=>submit({type:'interview/cancel',interviewId:i.id,reason:'Schedule changed'})}>Cancel with reason</Button></div>}
    </div>)}</Card>
  </Page>
}
function Evaluations() {
  const {applications,recruiter}=useRecruiter(), {submit,feedback}=useCommand()
  const [applicationId,setApplicationId]=useState(applications[0]?.id||''), [technical,setTechnical]=useState('3')
  const [communication,setCommunication]=useState('3'), [problemSolving,setProblemSolving]=useState('3')
  const [feedbackText,setFeedbackText]=useState(''), [internalNotes,setInternalNotes]=useState('')
  const save=final=>submit({type:'evaluation/save',applicationId,scores:{technical,communication,problemSolving},feedback:feedbackText,internalNotes,final})
  return <Page title="Candidate evaluations" intro="Human-entered rubric and recruiter-only notes. No automated ranking or hiring recommendation.">
    <Card title="Structured feedback"><div className="grid gap-4 sm:grid-cols-2"><AppSelect applications={applications} value={applicationId} onChange={setApplicationId}/>
      {[['Technical understanding',technical,setTechnical],['Communication',communication,setCommunication],['Problem-solving',problemSolving,setProblemSolving]].map(([label,value,set])=><Field key={label} label={`${label} (1–5)`} type="number" value={value} onChange={set}/>)}</div>
      <div className="mt-4 space-y-4"><FormField label="Written feedback">{props=><Textarea {...props} value={feedbackText} onChange={e=>setFeedbackText(e.target.value)}/>}</FormField>
      <FormField label="Recruiter-only notes">{props=><Textarea {...props} value={internalNotes} onChange={e=>setInternalNotes(e.target.value)}/>}</FormField></div>
      <div className="mt-4 flex gap-2"><Button variant="outline" onClick={()=>save(false)}>Save draft</Button><Button onClick={()=>save(true)}>Finalize evaluation</Button></div><Feedback value={feedback}/></Card>
    <Card title="Evaluation history">{recruiter.evaluations.length?recruiter.evaluations.map(e=><p className="border-b border-line py-3" key={e.id}>{e.applicationId} · {e.status} · {e.history.length} revision(s)</p>):'No evaluations recorded.'}</Card>
  </Page>
}
function Offers() {
  const {state,applications}=useRecruiter(), {submit,feedback}=useCommand()
  const [applicationId,setApplicationId]=useState(applications[0]?.id||''), [fixed,setFixed]=useState('900000'), [variable,setVariable]=useState('0')
  const offers=state.student.offers.filter(o=>applications.some(a=>a.id===o.applicationId))
  const metrics=recruiterMetrics(state)
  return <Page title="Offer management" intro={`Total offers: ${metrics.offers}. Unique students receiving offers: ${metrics.uniqueRecipients}. Only students accept or decline.`}>
    <Card title="Issue a demonstration offer"><div className="grid gap-4 sm:grid-cols-3"><AppSelect applications={applications} value={applicationId} onChange={setApplicationId}/>
      <Field label="Fixed annual INR" type="number" value={fixed} onChange={setFixed}/><Field label="Variable annual INR" type="number" value={variable} onChange={setVariable}/></div>
      <Button className="mt-4" onClick={()=>submit({type:'offer/issue',applicationId,driveId:applications.find(a=>a.id===applicationId)?.driveId,fixed,variable})}>Issue offer</Button><Feedback value={feedback}/></Card>
    <Card title="Responses">{offers.map(o=><div key={o.id} className="flex flex-wrap justify-between gap-2 border-b border-line py-3"><span>{o.applicationId} · {lpa(o.fixed+o.variable)} · {o.status}</span>{o.status==='Pending'&&<Button variant="outline" onClick={()=>submit({type:'offer/withdraw',offerId:o.id,reason:'Recruitment terms changed'})}>Withdraw with reason</Button>}</div>)}</Card>
  </Page>
}
function Notifications() {
  const {recruiter}=useRecruiter(), {submit}=useCommand()
  return <Page title="Recruiter notifications" intro={`${recruiter.notifications.filter(n=>!n.read).length} unread in the company workspace.`}>
    <Card action={<Button variant="outline" onClick={()=>submit({type:'notification/readAll',role:'recruiter'})}>Mark all as read</Button>}>
      {recruiter.notifications.map(n=><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3" key={n.id}><span>{n.title} · {n.read?'Read':'Unread'}</span><div className="flex gap-2">
        {n.path && <Link className="text-link" to={`/recruiter/${n.path}`}>View</Link>}
        {!n.read&&<Button variant="ghost" onClick={()=>submit({type:'notification/read',role:'recruiter',notificationId:n.id})}>Mark read</Button>}</div></div>)}</Card>
  </Page>
}
function DriveReview() {
  const {driveId}=useParams(), {drives}=useRecruiter(), {submit,feedback}=useCommand()
  const drive=drives.find(d=>d.id===driveId)
  if (!drive) return <Page title="Drive unavailable" intro="This drive is missing or outside the assigned company scope."><Link className="text-link" to="/recruiter/drives">Return to drives</Link></Page>
  return <Page title={drive.title} intro={`Approval: ${drive.approval}. Status: ${drive.status}.`}>
    <Card title="Proposal"><p>{drive.location} · {lpa(drive.annual)} · {drive.type}</p><p>Application deadline: {date(drive.deadline,true)} IST</p>
      {['Draft','Changes requested'].includes(drive.status)&&<Button className="mt-4" onClick={()=>submit({type:'drive/submitForApproval',driveId})}>Submit for officer approval</Button>}
      <Feedback value={feedback}/></Card>
  </Page>
}
export default function RecruiterWorkflow({route}) {
  if(route==='institutions') return <Participation/>
  if(route==='drives/create') return <CreateDrive/>
  if(route==='drives/detail'||route==='drives/edit') return <DriveReview/>
  if(route==='shortlists'||route==='pipeline') return <Shortlists pipeline={route==='pipeline'}/>
  if(route==='assessments') return <Assessments/>
  if(route==='interviews') return <Interviews/>
  if(route==='evaluations') return <Evaluations/>
  if(route==='offers') return <Offers/>
  return <Notifications/>
}
