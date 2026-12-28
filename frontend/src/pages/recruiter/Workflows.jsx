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
import WorkspacePage from '../../components/shared/WorkspacePage'

function Page({ title, children, intro }) { return <WorkspacePage title={title} intro={intro} context="Recruiter operations">{children}</WorkspacePage> }
function Field({label,value,onChange,type='text'}) { return <FormField label={label}>{props => <Input {...props} type={type} value={value} onChange={e=>onChange(e.target.value)}/>}</FormField> }
function Feedback({value}) { return value && <p role="status" className="text-sm">{value}</p> }
function AppSelect({applications,value,onChange}) { return <FormField label="Application">{props => <Select {...props} value={value} onChange={e=>onChange(e.target.value)}>{applications.map(a=><option key={a.id} value={a.id}>{a.id} · {driveById(a.driveId)?.title || a.driveId}</option>)}</Select>}</FormField> }
function Participation() {
  const {recruiter}=useRecruiter(), {submit,feedback}=useCommand()
  const [purpose,setPurpose]=useState('Campus recruitment for technical roles')
  return <Page title="Institutional participation" intro="Request institutional review. Recruiters cannot approve their own requests.">
    <Card title="Current relationships" description="Only officers may approve participation.">{recruiter.institutions.map(i=><div key={i.id} className="flex flex-wrap items-start justify-between gap-2 border-t border-line py-3"><div><p className="font-medium">{i.name}</p>{i.reason&&<p className="mt-1 text-sm text-secondary">Review reason: {i.reason}</p>}</div><StatusBadge>{i.status}</StatusBadge></div>)}</Card>
    <Card title="Request another fictional institution" description="Intended recipient: the additional campus placement team. This is an in-session request, not an email."><div className="max-w-xl"><Field label="Recruitment purpose" value={purpose} onChange={setPurpose}/></div>
      <Button className="mt-4" onClick={()=>submit({type:'participation/request',institutionId:'institution-new',name:'Fictional North Campus',purpose})}>Request participation</Button>
      <Feedback value={feedback}/></Card>
  </Page>
}
function CreateDrive() {
  const {recruiter}=useRecruiter(), {submit,feedback}=useCommand()
  const [title,setTitle]=useState(''), [annual,setAnnual]=useState('900000')
  const [created,setCreated]=useState('')
  return <Page title="Create placement drive" intro="A draft is not student-visible. An officer must approve and publish the submitted version.">
    <Card title="1 · Institution and job" description="Only the supported draft fields are editable. Eligibility, location and recruitment stages are not configurable in this demonstration."><div className="grid max-w-3xl gap-4 sm:grid-cols-2">
       <FormField label="Approved institution">{props => <Select {...props} disabled><option>Lantern Vale Institute</option></Select>}</FormField>
       <Field label="Job title" value={title} onChange={setTitle}/>
    </div></Card><Card title="2 · Annual compensation" description="Enter total annual INR; terms are reviewed by an officer before publication."><div className="max-w-sm">
       <Field label="Annual compensation (INR)" type="number" value={annual} onChange={setAnnual}/>
    </div></Card><Card title="3 · Save and submit" description="Saving creates a private draft. Submitting sends it to the officer queue; neither step publishes it to students."><div className="flex flex-wrap gap-3">
       <Button onClick={()=>{const result=submit({type:'drive/createDraft',title,annual});if(result.ok)setCreated(result.entityId)}}>Save draft</Button>
       {created && recruiter.drives.find(d=>d.id===created)?.status==='Draft' && <Button variant="outline" onClick={()=>submit({type:'drive/submitForApproval',driveId:created})}>Submit for officer approval</Button>}
    </div><div className="mt-3"><Feedback value={feedback}/>{created && <Link className="text-link" to={`/recruiter/drives/${created}`}>View new drive</Link>}</div></Card>
  </Page>
}
function Shortlists({pipeline=false}) {
  const {applications,drives}=useRecruiter(), {submit,feedback}=useCommand()
  const [driveId,setDriveId]=useState('')
  const rows=applications.filter(a=>!driveId||a.driveId===driveId).map(a=>({id:a.id,drive:drives.find(d=>d.id===a.driveId)?.title || a.driveId,status:a.status,stage:drives.find(d=>d.id===a.driveId)?.rounds?.[a.stage]||'Stage not available',shortlisted:!!a.shortlisted,selected:!!a.selected}))
  const [selected,setSelected]=useState([])
  const [reason,setReason]=useState('')
  return <Page title={pipeline?'Recruitment pipeline':'Shortlists'} intro="Only applications on assigned company drives are shown. Changes update the student's timeline.">
    <div className="flex flex-wrap items-end justify-between gap-3"><FormField label="Assigned drive">{props=><Select {...props} value={driveId} onChange={e=>setDriveId(e.target.value)}><option value="">All assigned drives</option>{drives.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</Select>}</FormField><p className="text-sm text-secondary">{rows.length} {rows.length===1?'candidate':'candidates'} · {rows.filter(a=>a.shortlisted).length} shortlisted</p></div>
    {pipeline&&<p className="text-sm text-secondary">Advance and selection are validated by the existing recruitment rules. Rejection requires a reason in the panel below.</p>}
    <DataTable caption={pipeline?'Recruitment pipeline':'Shortlist decisions'} rows={rows} columns={[
       {key:'id',label:'Application',render:a=><Link className="text-link" to={`/recruiter/applicants/${a.id}`}>{a.id}</Link>},
       {key:'drive',label:'Drive'},{key:'status',label:'Status',render:a=><StatusBadge>{a.status}</StatusBadge>},{key:'stage',label:'Current stage'},{key:'shortlisted',label:'Shortlisted',render:a=>a.shortlisted?'Yes':'No'},
      {key:'actions',label:'Actions',render:a=><div className="flex flex-wrap gap-2">
         <Button variant="outline" aria-label={`${a.shortlisted?'Remove shortlist':'Shortlist'} ${a.id}`} disabled={a.status!=='Active'} onClick={()=>submit({type:a.shortlisted?'application/removeShortlist':'application/shortlist',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id})}>{a.shortlisted?'Remove shortlist':'Shortlist'}</Button>
         {pipeline && <Button variant="outline" aria-label={`Advance ${a.id}`} disabled={a.status!=='Active'} onClick={()=>submit({type:'application/advance',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id})}>Advance</Button>}
         {pipeline && <Button variant="outline" aria-label={`Select ${a.id}`} disabled={a.status!=='Active'} onClick={()=>submit({type:'application/select',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id})}>Select</Button>}
          {pipeline && <Button variant="outline" aria-label={`Reject ${a.id} with reason`} disabled={a.status!=='Active'||reason.trim().length<3} onClick={()=>submit({type:'application/reject',driveId:applications.find(x=>x.id===a.id).driveId,applicationId:a.id,reason})}>Reject with reason</Button>}
       </div>},
     ]}/><Feedback value={feedback}/>
     {pipeline && <div className="grid gap-5 lg:grid-cols-2"><Card title="Reason for candidate rejection" description="Enter a reason before using Reject with reason in the candidate row above."><div className="max-w-lg"><Field label="Rejection reason" value={reason} onChange={setReason}/></div></Card>
        <Card title="Bulk advance selected applications" description="Selection is independent from rejection. The command validates the entire set before changing any stage."><div className="space-y-2">{rows.filter(a=>a.status==='Active').map(a=><label className="flex min-h-11 items-center gap-3" key={a.id}><input type="checkbox" aria-label={`Select ${a.id} for bulk advance`} checked={selected.includes(a.id)} onChange={e=>setSelected(e.target.checked?[...selected,a.id]:selected.filter(id=>id!==a.id))}/>{a.id}</label>)}</div>
       <Button className="mt-4" disabled={!selected.length} onClick={()=>{if(submit({type:'application/bulkAdvance',applicationIds:selected}).ok)setSelected([])}}>Advance {selected.length} selected</Button></Card></div>}
  </Page>
}
function Assessments() {
  const {recruiter,applications,drives}=useRecruiter(), {submit,feedback}=useCommand()
  const [title,setTitle]=useState('Technical assessment'), [max,setMax]=useState('100'), [passing,setPassing]=useState('60')
  const [driveId,setDriveId]=useState('quay-platform')
  const [assessmentId,setAssessmentId]=useState(''), [applicationId,setApplicationId]=useState(applications[0]?.id||''), [score,setScore]=useState('')
  const selected=recruiter.assessments.find(a=>a.id===assessmentId)
  return <Page title="Assessments" intro="Assessment thresholds inform human review; they never automatically reject or select candidates.">
    <Card title="1 · Set up assessment" description="Choose a published assigned drive, then enter an assessment title and mark thresholds."><div className="grid max-w-4xl gap-4 sm:grid-cols-2">
      <FormField label="Assessment drive">{props=><Select {...props} value={driveId} onChange={e=>setDriveId(e.target.value)}>
        {drives.filter(d=>d.status==='Published').map(d=><option key={d.id} value={d.id}>{d.title}</option>)}
      </Select>}</FormField>
      <Field label="Title" value={title} onChange={setTitle}/><Field label="Maximum marks" type="number" value={max} onChange={setMax}/><Field label="Passing marks" type="number" value={passing} onChange={setPassing}/></div>
      <Button className="mt-4" onClick={()=>{const result=submit({type:'assessment/create',driveId,title,maximum:max,passing});if(result.ok){setAssessmentId(result.entityId);setApplicationId(applications.find(a=>a.driveId===driveId)?.id||'')}}}>Create assessment</Button></Card>
    <Card title="2 · Candidate attendance and results" description="Assign → attend → record score → complete. A score alone never makes an employment decision.">{recruiter.assessments.length?<><div className="max-w-xl"><FormField label="Assessment">{props=><Select {...props} value={assessmentId} onChange={e=>setAssessmentId(e.target.value)}><option value="">Select assessment</option>{recruiter.assessments.map(a=><option key={a.id} value={a.id}>{a.title} · {drives.find(d=>d.id===a.driveId)?.title||'Assigned drive'} · {a.status}</option>)}</Select>}</FormField></div>
      {selected && <div className="mt-4 max-w-xl space-y-4"><p className="text-sm text-secondary">{selected.title} · Maximum {selected.maximum} · Passing {selected.passing} · <StatusBadge>{selected.status}</StatusBadge></p><AppSelect applications={applications.filter(a=>a.driveId===selected.driveId)} value={applicationId} onChange={setApplicationId}/>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>submit({type:'assessment/assign',assessmentId,applicationId})}>Assign candidate</Button>
        <Button variant="outline" onClick={()=>submit({type:'assessment/attendance',assessmentId,applicationId,present:true})}>Mark attended</Button></div>
        <Field label="Score" value={score} onChange={setScore} type="number"/>
        <div className="flex flex-wrap gap-2"><Button onClick={()=>submit({type:'assessment/result',assessmentId,applicationId,score})}>Record result</Button>
        <Button variant="outline" onClick={()=>submit({type:'assessment/complete',assessmentId})}>Complete assessment</Button></div></div>}
      </>:<EmptyState title="No assessments" description="Create an assessment for an assigned published drive."/>}
      <Feedback value={feedback}/>{recruiter.assessmentResults.length>0&&<div className="mt-5"><DataTable caption="Assigned assessment results" rows={recruiter.assessmentResults} columns={[{key:'applicationId',label:'Application'},{key:'score',label:'Score'},{key:'maximum',label:'Maximum'},{key:'outcome',label:'Outcome'}]}/></div>}</Card>
  </Page>
}
function Interviews() {
  const {applications,state}=useRecruiter(), {submit,feedback}=useCommand()
  const [applicationId,setApplicationId]=useState(applications[0]?.id||''), [at,setAt]=useState('2027-02-20T10:00:00+05:30')
  const [duration,setDuration]=useState('60'), [interviewerId,setInterviewerId]=useState('recruiter-lumen-01')
  const records=state.student.interviews.filter(i=>applications.some(a=>a.id===i.applicationId))
  return <Page title="Interview scheduling" intro="Appointments share the student calendar. Overlapping candidate or interviewer slots are rejected; adjacent slots are permitted.">
    <Card title="Schedule interview" description="Enter a start time with IST offset, for example 2027-02-20T10:00:00+05:30. Adjacent slots are allowed."><div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      <AppSelect applications={applications} value={applicationId} onChange={setApplicationId}/>
      <Field label="Start time (ISO with IST offset)" value={at} onChange={setAt}/>
      <Field label="Duration (minutes)" type="number" value={duration} onChange={setDuration}/>
      <Field label="Interviewer ID" value={interviewerId} onChange={setInterviewerId}/>
    </div><Button className="mt-4" onClick={()=>submit({type:'interview/schedule',applicationId,at,duration,interviewerId})}>Schedule interview</Button><Feedback value={feedback}/></Card>
    <Card title="Assigned interviews" description={`${records.length} company-scoped appointments; completed and cancelled records remain in the agenda.`}>{records.length?records.map(i=><div className="border-b border-line py-3" key={i.id}><p className="font-medium">{i.applicationId} · {date(i.at,true)} IST</p><p className="mt-1 text-sm text-secondary">{i.duration||60} minutes · {i.interviewerId||'Interviewer not recorded'} · <StatusBadge>{i.status}</StatusBadge></p>
      {i.status==='Scheduled' && <div className="mt-2 flex flex-wrap gap-2"><Button variant="outline" onClick={()=>submit({type:'interview/reschedule',interviewId:i.id,applicationId:i.applicationId,at,duration,interviewerId})}>Reschedule to entered time</Button>
        <Button variant="outline" onClick={()=>submit({type:'interview/complete',interviewId:i.id,attended:true})}>Complete · attended</Button>
        <Button variant="outline" onClick={()=>submit({type:'interview/cancel',interviewId:i.id,reason:'Schedule changed'})}>Cancel with reason</Button></div>}
    </div>):<EmptyState title="No assigned interviews" description="Schedule one for an authorized application; conflicts are checked when submitted."/>}</Card>
  </Page>
}
function Evaluations() {
  const {applications,recruiter}=useRecruiter(), {submit,feedback}=useCommand()
  const [applicationId,setApplicationId]=useState(applications[0]?.id||''), [technical,setTechnical]=useState('3')
  const [communication,setCommunication]=useState('3'), [problemSolving,setProblemSolving]=useState('3')
  const [feedbackText,setFeedbackText]=useState(''), [internalNotes,setInternalNotes]=useState('')
  const save=final=>submit({type:'evaluation/save',applicationId,scores:{technical,communication,problemSolving},feedback:feedbackText,internalNotes,final})
  return <Page title="Candidate evaluations" intro="Human-entered rubric and recruiter-only notes. No automated ranking or hiring recommendation.">
    <Card title="Candidate and job context" description="Only authorized applications are available. Draft notes remain confidential to the recruiter."><div className="max-w-xl"><AppSelect applications={applications} value={applicationId} onChange={setApplicationId}/></div><p className="mt-3 text-sm text-secondary">{applications.find(a=>a.id===applicationId)?.status||'No application selected'} · Current recruitment stage is managed in the pipeline.</p></Card>
    <Card title="Structured feedback" description="Three job-relevant 1–5 scores. Finalization requires written feedback; neither score nor threshold automatically selects a candidate."><div className="grid max-w-3xl gap-4 sm:grid-cols-3">
      {[['Technical understanding',technical,setTechnical],['Communication',communication,setCommunication],['Problem-solving',problemSolving,setProblemSolving]].map(([label,value,set])=><Field key={label} label={`${label} (1–5)`} type="number" value={value} onChange={set}/>)}</div>
      <div className="mt-4 space-y-4"><FormField label="Written feedback">{props=><Textarea {...props} value={feedbackText} onChange={e=>setFeedbackText(e.target.value)}/>}</FormField>
      <FormField label="Recruiter-only notes">{props=><Textarea {...props} value={internalNotes} onChange={e=>setInternalNotes(e.target.value)}/>}</FormField></div>
      <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" onClick={()=>save(false)}>Save draft</Button><Button onClick={()=>save(true)}>Finalize evaluation</Button></div><Feedback value={feedback}/></Card>
    <Card title="Evaluation history">{recruiter.evaluations.length?recruiter.evaluations.map(e=><p className="border-b border-line py-3" key={e.id}>{e.applicationId} · <StatusBadge>{e.status}</StatusBadge> · {e.history.length} revision(s)</p>):<EmptyState title="No evaluations yet" description="Save an authorized candidate's draft to begin a local history."/>}</Card>
  </Page>
}
function Offers() {
  const {state,applications}=useRecruiter(), {submit,feedback}=useCommand()
  const [applicationId,setApplicationId]=useState(applications[0]?.id||''), [fixed,setFixed]=useState('900000'), [variable,setVariable]=useState('0')
  const offers=state.student.offers.filter(o=>applications.some(a=>a.id===o.applicationId))
  const metrics=recruiterMetrics(state)
  return <Page title="Offer management" intro={`Total offers: ${metrics.offers}. Unique students receiving offers: ${metrics.uniqueRecipients}. Only students accept or decline.`}>
    <Card title="Offer outcomes" description="Issued offers and student responses on assigned drives."><dl className="grid grid-cols-3 gap-3">{[['Issued',metrics.offers],['Pending',offers.filter(o=>o.status==='Pending').length],['Accepted',metrics.accepted]].map(([label,value])=><div key={label}><dt className="text-xs text-secondary">{label}</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd></div>)}</dl></Card>
    <Card title="Issue a demonstration offer" description="Selection in the recruitment pipeline is required. An offer is not a student acceptance."><div className="grid max-w-4xl gap-4 sm:grid-cols-3"><AppSelect applications={applications} value={applicationId} onChange={setApplicationId}/>
      <Field label="Fixed annual INR" type="number" value={fixed} onChange={setFixed}/><Field label="Variable annual INR" type="number" value={variable} onChange={setVariable}/></div>
      <Button className="mt-4" onClick={()=>submit({type:'offer/issue',applicationId,driveId:applications.find(a=>a.id===applicationId)?.driveId,fixed,variable})}>Issue offer</Button><Feedback value={feedback}/></Card>
    <Card title="Responses" description="Company-scoped student responses; recruiters cannot accept or decline on a candidate's behalf.">{offers.length?offers.map(o=><div key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3"><div><p className="font-medium">{o.applicationId} · {lpa(o.fixed+o.variable)}</p><p className="mt-1 text-sm text-secondary">Annual fixed {lpa(o.fixed)} · variable {lpa(o.variable)} · {o.deadline?`Response by ${date(o.deadline)}`:'No response deadline recorded'}</p></div><div className="flex flex-wrap items-center gap-2"><StatusBadge>{o.status}</StatusBadge>{o.status==='Pending'&&<Button variant="outline" onClick={()=>submit({type:'offer/withdraw',offerId:o.id,reason:'Recruitment terms changed'})}>Withdraw with reason</Button>}</div></div>):<EmptyState title="No offers issued yet" description="Select an eligible candidate through the recruitment pipeline before issuing an offer."/>}</Card>
  </Page>
}
function Notifications() {
  const {recruiter}=useRecruiter(), {submit}=useCommand()
  const [unread,setUnread]=useState(false)
  const visible=recruiter.notifications.filter(n=>!unread||!n.read)
  return <Page title="Recruiter notifications" intro={`${recruiter.notifications.filter(n=>!n.read).length} unread in the company workspace.`}>
    <div className="flex flex-wrap gap-2"><Button variant="outline" aria-pressed={unread} onClick={()=>setUnread(!unread)}>{unread?'Show all':'Show unread only'}</Button><Button variant="outline" onClick={()=>submit({type:'notification/readAll',role:'recruiter'})}>Mark all as read</Button></div>
    <Card title={`${visible.length} ${unread?'unread':'company'} notifications`}>
      {visible.length?visible.map(n=><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3" key={n.id}><div><p className={n.read?'':'font-semibold'}>{n.title}</p>{n.content && <p className="whitespace-pre-wrap text-sm">{n.content}</p>}<p className="text-xs text-secondary">{n.category} · {n.at?`${date(n.at,true)} IST`:'Time not recorded'}</p></div><div className="flex flex-wrap items-center gap-2"><StatusBadge>{n.read?'Read':'Unread'}</StatusBadge>
        {n.path && <Link className="text-link" to={`/recruiter/${n.path}`} onClick={()=>submit({type:'notification/read',role:'recruiter',notificationId:n.id})}>View related record</Link>}
        {!n.read&&<Button variant="ghost" onClick={()=>submit({type:'notification/read',role:'recruiter',notificationId:n.id})}>Mark read</Button>}</div></div>):<EmptyState title="No matching notifications" description="Try showing all company notifications."/>}</Card>
  </Page>
}
function DriveReview({edit=false}) {
  const {driveId}=useParams(), {drives,recruiter,applications}=useRecruiter(), {submit,feedback}=useCommand()
  const drive=drives.find(d=>d.id===driveId)
  if (!drive) return <Page title="Drive unavailable" intro="This drive is missing or outside the assigned company scope."><Link className="text-link" to="/recruiter/drives">Return to drives</Link></Page>
  const activity=recruiter.activity.filter(a=>a.targetId===driveId)
  return <Page title={drive.title} intro={`${edit?'Review-only proposal; material editing is not implemented. ':''}Assigned company drive · officer approval and publication are separate steps.`}>
    <Card title="Approval and publication" description="Submitting a draft requests officer review; recruiters cannot publish it."><div className="flex flex-wrap gap-3"><StatusBadge>{drive.approval}</StatusBadge><StatusBadge>{drive.status}</StatusBadge></div>
      {drive.reviewReason&&<p className="mt-3 text-sm">Officer review reason: {drive.reviewReason}</p>}
      {['Draft','Changes requested'].includes(drive.status)&&<Button className="mt-4" onClick={()=>submit({type:'drive/submitForApproval',driveId})}>Submit for officer approval</Button>}
      <div className="mt-3"><Feedback value={feedback}/></div></Card>
    <Card title="Job and eligibility"><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['Location',drive.location||'Not provided'],['Employment type',drive.type||'Not provided'],['Annual compensation',lpa(drive.annual)],['Application deadline',drive.deadline?`${date(drive.deadline,true)} IST`:'Not provided'],['Minimum CGPA',drive.criteria?.cgpa??'Not provided'],['Maximum active backlogs',drive.criteria?.active??'Not provided'],['Eligible departments',drive.criteria?.departments?.join(', ')||'Not provided'],['Applicants',applications.filter(a=>a.driveId===driveId).length]].map(([name,value])=><div key={name}><dt className="text-sm text-secondary">{name}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl></Card>
    <div className="grid gap-5 lg:grid-cols-2"><Card title="Recruitment stages">{drive.rounds?.length?<ol className="list-decimal space-y-2 pl-5">{drive.rounds.map(round=><li key={round}>{round}</li>)}</ol>:<p className="text-secondary">Stages are not configurable in this demonstration.</p>}</Card>
      <Card title="Drive activity" description="Session events for this assigned drive only.">{activity.length?activity.map(a=><p className="border-b border-line py-2 text-sm" key={a.id}>{a.action} · {date(a.at,true)} IST</p>):<p className="text-sm text-secondary">No recruiter activity recorded for this drive in this session.</p>}</Card></div>
  </Page>
}
export default function RecruiterWorkflow({route}) {
  if(route==='institutions') return <Participation/>
  if(route==='drives/create') return <CreateDrive/>
  if(route==='drives/detail'||route==='drives/edit') return <DriveReview edit={route==='drives/edit'}/>
  if(route==='shortlists'||route==='pipeline') return <Shortlists pipeline={route==='pipeline'}/>
  if(route==='assessments') return <Assessments/>
  if(route==='interviews') return <Interviews/>
  if(route==='evaluations') return <Evaluations/>
  if(route==='offers') return <Offers/>
  return <Notifications/>
}
