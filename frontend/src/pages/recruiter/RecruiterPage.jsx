import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card, MetricCard, BentoGrid, StatusBadge } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { SearchInput } from '../../components/ui/Forms'
import { date } from '../../features/student/data'
import { useRecruiter } from '../../features/recruiter/context'
import RecruiterWorkflow from './Workflows'
import { recruiterMetrics } from '../../features/recruiter/commands'
import RecruiterReports from './RecruiterReports'

const link = (path, text) => <Link className="text-link" to={`/recruiter/${path}`}>{text}</Link>
function Page({ title, intro, children }) { return <div className="space-y-6"><header><p className="eyebrow mb-2">Recruiter operations</p><h1>{title}</h1><p className="mt-2 max-w-3xl text-muted">{intro}</p></header>{children}</div> }
function Dashboard() {
  const { drives, recruiter, state } = useRecruiter()
  const metrics = recruiterMetrics(state)
  return <Page title="Recruiter dashboard" intro="A scoped view of Lumen Quay recruitment activity. Counts come from assigned synthetic drives.">
    <BentoGrid>
      <MetricCard label="Participating institutions" value={recruiter.institutions.filter(i=>i.status==='Approved').length} note="Approved relationships"/>
      <MetricCard label="Active drives" value={drives.filter(d=>d.status==='Published').length} note="Assigned published drives"/>
      <MetricCard label="Applications received" value={metrics.applications} note="Authorized applications"/>
      <MetricCard label="Shortlisted" value={metrics.shortlisted} note="Explicit human decisions"/>
      <MetricCard label="Upcoming interviews" value={metrics.interviews} note="Scheduled appointments"/>
      <MetricCard label="Offers issued" value={metrics.offers} note={`${metrics.uniqueRecipients} unique students · ${metrics.accepted} accepted`}/>
    </BentoGrid>
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Recruitment funnel"><DataTable rows={[['Applications',metrics.applications],['Shortlisted',metrics.shortlisted],['Interviews',metrics.interviews],['Offers',metrics.offers]].map(([stage,count])=>({id:stage,stage,count}))} columns={['stage','count'].map(key=>({key,label:key[0].toUpperCase()+key.slice(1)}))}/></Card>
      <Card title="Quick actions"><ul className="space-y-3"><li>{link('drives/create','Create a placement drive draft')}</li><li>{link('applicants','Review authorized applicants')}</li><li>{link('interviews','Coordinate interviews')}</li><li>{link('reports','Export a scoped report')}</li></ul></Card>
    </div>
  </Page>
}
function Drives() {
  const {drives,applications}=useRecruiter()
  return <Page title="Placement drives" intro="Only assigned company drives appear. Officer approval is required before student publication.">
    <Card action={link('drives/create','Create drive draft')}><DataTable caption="Assigned drives" rows={drives} columns={[
      {key:'title',label:'Opportunity',render:d=>link(`drives/${d.id}`,d.title)},
      {key:'approval',label:'Approval',render:d=><StatusBadge>{d.approval}</StatusBadge>},
      {key:'status',label:'Status'},
      {key:'applications',label:'Applications',render:d=>applications.filter(a=>a.driveId===d.id).length},
      {key:'action',label:'Review',render:d=>link(`drives/${d.id}/edit`,'Review proposal')},
    ]}/></Card>
  </Page>
}
function Applicants() {
  const {applications,drives}=useRecruiter()
  const [q,setQ]=useState('')
  const rows=applications.filter(a=>`${a.id} ${drives.find(d=>d.id===a.driveId)?.title}`.toLowerCase().includes(q.toLowerCase()))
  return <Page title="Authorized applicants" intro="Candidates are visible only through assigned company drives.">
    <Card><SearchInput label="Search applicants" placeholder="Search by application or drive" value={q} onChange={e=>setQ(e.target.value)}/>
      <DataTable caption="Assigned applicants" rows={rows.map(a=>({...a,drive:drives.find(d=>d.id===a.driveId)?.title||a.driveId,
        round:drives.find(d=>d.id===a.driveId)?.rounds?.[a.stage]||'Unavailable'}))}
      columns={[{key:'id',label:'Application',render:a=>link(`applicants/${a.id}`,a.id)},{key:'drive',label:'Drive'},
        {key:'status',label:'Status',render:a=><StatusBadge>{a.status}</StatusBadge>},{key:'round',label:'Current stage'}]}/></Card>
  </Page>
}
function Detail({ applicant=false }) {
  const {applicationId}=useParams()
  const {applications,state}=useRecruiter()
  const record=applications.find(a=>a.id===applicationId)
  if(applicant&&!record) return <Page title="Applicant unavailable" intro="This application is missing or outside the assigned company scope.">{link('applicants','Return to authorized applicants')}</Page>
  return <Page title={applicant?'Applicant details':'Company profile'} intro="This record is synthetic and scoped to the current recruiter demonstration.">
    <Card title={applicant?'Authorized candidate summary':'Lumen Quay'}><dl className="grid gap-4 sm:grid-cols-3">
      <div><dt className="text-muted">Name</dt><dd>{applicant?state.student.profile.name:'Lumen Quay'}</dd></div>
      <div><dt className="text-muted">Institution</dt><dd>Lantern Vale Institute</dd></div>
      <div><dt className="text-muted">Visibility</dt><dd>Assigned recruitment scope</dd></div></dl></Card>
    {applicant && <Card title="Recruitment timeline"><ol className="space-y-2">{record.history.map((h,i)=><li key={`${h.at}-${i}`}>{date(h.at,true)} IST · {h.label}</li>)}</ol>
      <p className="mt-4 text-muted">Officer-only notes and internal evaluations are not shown to students.</p></Card>}
  </Page>
}
function Analytics() {
  const {state}=useRecruiter()
  const metrics=recruiterMetrics(state)
  return <Page title="Recruiter analytics" intro="Current assigned-company records; skill coverage and assessment scores are not hiring forecasts.">
    <BentoGrid><MetricCard label="Applications" value={metrics.applications} note="Assigned drives"/>
      <MetricCard label="Shortlisted" value={metrics.shortlisted} note="Human decisions"/>
      <MetricCard label="Scheduled interviews" value={metrics.interviews} note="Current appointments"/>
      <MetricCard label="Offers" value={metrics.offers} note={`${metrics.accepted} accepted · ${metrics.uniqueRecipients} unique recipients`}/></BentoGrid>
    <Card title="Drive activity"><DataTable caption="Recruitment by drive" rows={state.recruiter.drives.map(d=>({id:d.id,
      title:d.title,applications:state.student.applications.filter(a=>a.driveId===d.id).length,
      offers:state.student.offers.filter(o=>state.student.applications.some(a=>a.id===o.applicationId&&a.driveId===d.id)).length}))}
      columns={[{key:'title',label:'Drive'},{key:'applications',label:'Applications'},{key:'offers',label:'Offers'}]}/></Card>
  </Page>
}
function Settings() {
  const {recruiter}=useRecruiter()
  return <Page title="Recruiter settings" intro="Read-only demonstration identity. Theme is managed through the workspace appearance controls.">
    <Card title="Assigned identity"><dl><dt>Recruiter</dt><dd>{recruiter.name}</dd><dt>Company</dt><dd>Lumen Quay</dd>
      <dt>Account status</dt><dd>{recruiter.status}</dd></dl></Card>
    <Card title="Recent activity"><ol className="space-y-2">{recruiter.activity.length?
      recruiter.activity.map(a=><li key={a.id}>{a.action} · {a.targetId} · {date(a.at,true)} IST</li>):
      <li>No local recruiter actions yet.</li>}</ol></Card>
  </Page>
}
export default function RecruiterPage({ route }) {
  if (['institutions','drives/create','drives/detail','drives/edit','shortlists','pipeline','assessments','interviews','evaluations','offers','notifications'].includes(route)) return <RecruiterWorkflow route={route}/>
  if(route==='dashboard') return <Dashboard/>
  if(route==='company') return <Detail/>
  if(route==='applicants') return <Applicants/>
  if(route==='applicants/detail') return <Detail applicant/>
  if(route==='drives') return <Drives/>
  if(route==='reports') return <RecruiterReports/>
  if(route==='analytics') return <Analytics/>
  if(route==='settings') return <Settings/>
  return <Page title="Recruiter route unavailable" intro="Choose an assigned recruiter workflow.">{link('dashboard','Return to dashboard')}</Page>
}
