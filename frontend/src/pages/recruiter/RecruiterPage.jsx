import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card, MetricCard, BentoGrid, StatusBadge } from '../../components/ui/Display'
import { DataTable, Pagination } from '../../components/ui/DataTable'
import { FormField, SearchInput, Select } from '../../components/ui/Forms'
import { companyFor, date, lpa, now } from '../../features/student/data'
import { useRecruiter } from '../../features/recruiter/context'
import RecruiterWorkflow from './Workflows'
import { recruiterMetrics } from '../../features/recruiter/commands'
import RecruiterReports from './RecruiterReports'
import WorkspacePage from '../../components/shared/WorkspacePage'
import { DashboardActionList, DashboardActivityList } from '../../components/shared/DashboardSections'

const link = (path, text) => <Link className="text-link" to={`/recruiter/${path}`}>{text}</Link>
function Page({ title, intro, children }) { return <WorkspacePage title={title} intro={intro} context="Recruiter operations">{children}</WorkspacePage> }
function Dashboard() {
  const { drives, recruiter, state, applications } = useRecruiter()
  const metrics = recruiterMetrics(state)
  const pendingOffers = state.student.offers.filter(o => o.status === 'Pending').length
  const submitted = drives.filter(d => ['Pending approval', 'Approved'].includes(d.status)).length
  const changesRequested = drives.filter(d => d.status === 'Changes requested').length
  const pendingEvaluations = recruiter.evaluations.filter(e => e.status === 'Draft').length
  const pendingReviews = applications.filter(a => a.status === 'Active' && !a.shortlisted).length
  const openAssessments = recruiter.assessments.filter(a => a.status !== 'Completed').length
  const appointments = state.student.interviews.filter(i => i.status === 'Scheduled' && Date.parse(i.at) >= Date.parse(now))
  const company = drives.length ? companyFor(drives[0])?.name : 'Assigned company'
  const activity = recruiter.activity.slice(0, 4).map(a => ({ ...a, at: `${date(a.at, true)} IST` }))
  return <Page title="Recruiter dashboard" intro={`${company} · ${recruiter.name} · synthetic, assigned recruitment records.`}>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
      <Card title="Next recruitment actions" description="Direct access to assigned-company workflows."><DashboardActionList items={[
        ...(pendingReviews ? [{ to: '/recruiter/applicants', label: `Review ${pendingReviews} active ${pendingReviews === 1 ? 'application' : 'applications'} not shortlisted`, context: 'Applicants' }] : []),
        ...(openAssessments ? [{ to: '/recruiter/assessments', label: `Manage ${openAssessments} open ${openAssessments === 1 ? 'assessment' : 'assessments'}`, context: 'Assessments' }] : []),
        ...(pendingEvaluations ? [{ to: '/recruiter/evaluations', label: `Continue ${pendingEvaluations} draft ${pendingEvaluations === 1 ? 'evaluation' : 'evaluations'}`, context: 'Evaluations' }] : []),
        ...(submitted ? [{ to: '/recruiter/drives', label: `Track ${submitted} ${submitted === 1 ? 'drive' : 'drives'} in officer review`, context: 'Drives' }] : []),
        ...(changesRequested ? [{ to: '/recruiter/drives', label: `Follow up on ${changesRequested} changes requested`, context: 'Drives' }] : []),
        ...(pendingOffers ? [{ to: '/recruiter/offers', label: `${pendingOffers} ${pendingOffers === 1 ? 'offer awaits' : 'offers await'} student response`, context: 'Offers' }] : []),
      ]} empty="No recruitment decisions need attention right now." /></Card>
      <Card title="Schedule and offers" description="Upcoming appointments and student response state."><p className="text-3xl font-semibold tabular-nums">{appointments.length} <span className="text-base font-normal text-secondary">upcoming interviews</span></p><p className="mt-3 text-sm text-secondary">{pendingOffers} offers awaiting student response · {metrics.accepted} accepted</p><div className="mt-4 flex flex-wrap gap-4 text-sm">{link('interviews','Open interviews')}{link('offers','Review offers')}</div></Card>
    </div>
    <BentoGrid><MetricCard className="lg:col-span-3" label="Published drives" value={drives.filter(d=>d.status==='Published').length} note="Assigned company records"/><MetricCard className="lg:col-span-3" label="Applications received" value={metrics.applications} note="Authorized drive applications"/><MetricCard className="lg:col-span-3" label="Shortlisted" value={metrics.shortlisted} note="Human shortlist decisions"/><MetricCard className="lg:col-span-3" label="Offers issued" value={metrics.offers} note={`${metrics.uniqueRecipients} distinct recipients`}/></BentoGrid>
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Recruitment activity by step" description="Current record counts; stages are not a sequential conversion funnel."><DataTable caption="Recruiter activity counts" rows={[['Applications',metrics.applications],['Shortlisted',metrics.shortlisted],['Assessments created',recruiter.assessments.length],['Scheduled interviews',metrics.interviews],['Offers issued',metrics.offers],['Offers accepted',metrics.accepted]].map(([stage,count])=>({id:stage,stage,count}))} columns={[{key:'stage',label:'Activity'},{key:'count',label:'Records'}]}/></Card>
      <Card title="Partnerships and recent actions" description={`${recruiter.institutions.filter(i=>i.status==='Approved').length} approved institutional relationships.`}><div className="mb-4">{link('institutions','Review institutional relationships')}</div><DashboardActivityList items={activity} empty="No recruiter actions recorded in this session." /></Card>
    </div>
  </Page>
}
function Drives() {
  const {drives,applications}=useRecruiter()
  const [query,setQuery]=useState(''), [status,setStatus]=useState('All statuses'), [page,setPage]=useState(1)
  const matches=drives.filter(d=>`${d.title} ${d.status} ${d.institutionId}`.toLowerCase().includes(query.toLowerCase()) && (status==='All statuses'||d.status===status))
  const pages=Math.max(1,Math.ceil(matches.length/8))
  return <Page title="Placement drives" intro="Only assigned company drives appear. Officer approval is required before student publication.">
    <div className="flex flex-wrap items-end gap-3"><div className="min-w-[min(100%,17rem)] flex-1"><label htmlFor="drive-search" className="mb-2 block text-sm font-medium">Search assigned drives</label><SearchInput id="drive-search" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></div><FormField label="Drive status">{props=><Select {...props} value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>{['All statuses',...new Set(drives.map(d=>d.status))].map(s=><option key={s}>{s}</option>)}</Select>}</FormField>{link('drives/create','Create drive draft')}</div>
    <section aria-label="Assigned drives" className="space-y-3"><p className="text-sm text-secondary" aria-live="polite">{matches.length} assigned {matches.length===1?'drive':'drives'} · Status changes require officer review.</p><DataTable caption="Assigned drives" rows={matches.slice((page-1)*8,page*8)} columns={[
       {key:'title',label:'Opportunity',render:d=>link(`drives/${d.id}`,d.title)},
       {key:'approval',label:'Approval',render:d=><StatusBadge>{d.approval}</StatusBadge>},
       {key:'status',label:'Status',render:d=><StatusBadge>{d.status}</StatusBadge>},
       {key:'deadline',label:'Deadline',render:d=>date(d.deadline)},
       {key:'annual',label:'Annual compensation',render:d=>lpa(d.annual)},
       {key:'applications',label:'Applications',render:d=>applications.filter(a=>a.driveId===d.id).length},
       {key:'action',label:'Review',render:d=>link(`drives/${d.id}/edit`,`Review ${d.title}`)},
    ]}/>{pages>1&&<Pagination page={page} totalPages={pages} onChange={setPage}/>}</section>
  </Page>
}
function Applicants() {
  const {applications,drives}=useRecruiter()
  const [q,setQ]=useState('')
  const [driveId,setDriveId]=useState(''), [status,setStatus]=useState(''), [page,setPage]=useState(1)
  const rows=applications.filter(a=>`${a.id} ${drives.find(d=>d.id===a.driveId)?.title}`.toLowerCase().includes(q.toLowerCase())&&(!driveId||a.driveId===driveId)&&(!status||a.status===status))
  const pages=Math.max(1,Math.ceil(rows.length/8))
  return <Page title="Authorized applicants" intro="Candidates are visible only through assigned company drives.">
    <div className="flex flex-wrap items-end gap-3"><div className="min-w-[min(100%,17rem)] flex-1"><label htmlFor="applicant-search" className="mb-2 block text-sm font-medium">Search applicants</label><SearchInput id="applicant-search" label="Search applicants" placeholder="Application or role" value={q} onChange={e=>{setQ(e.target.value);setPage(1)}}/></div><FormField label="Assigned drive">{props=><Select {...props} value={driveId} onChange={e=>{setDriveId(e.target.value);setPage(1)}}><option value="">All assigned drives</option>{drives.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</Select>}</FormField><FormField label="Application status">{props=><Select {...props} value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option>{[...new Set(applications.map(a=>a.status))].map(s=><option key={s}>{s}</option>)}</Select>}</FormField><button className="btn btn-ghost" onClick={()=>{setQ('');setDriveId('');setStatus('');setPage(1)}}>Reset filters</button></div>
      <section aria-label="Assigned applicants" className="space-y-3"><p className="text-sm text-secondary" aria-live="polite">{rows.length} authorized {rows.length===1?'application':'applications'} match</p><DataTable caption="Assigned applicants" rows={rows.slice((page-1)*8,page*8).map(a=>({...a,drive:drives.find(d=>d.id===a.driveId)?.title||a.driveId,
        round:drives.find(d=>d.id===a.driveId)?.rounds?.[a.stage]||'Unavailable'}))}
       columns={[{key:'id',label:'Application',render:a=>link(`applicants/${a.id}`,a.id)},{key:'drive',label:'Drive'},
         {key:'status',label:'Status',render:a=><StatusBadge>{a.status}</StatusBadge>},{key:'round',label:'Current stage'}]}/>{pages>1&&<Pagination page={page} totalPages={pages} onChange={setPage}/>}</section>
  </Page>
}
function Detail({ applicant=false }) {
  const {applicationId}=useParams()
  const {applications,state,drives,recruiter}=useRecruiter()
  const record=applications.find(a=>a.id===applicationId)
  if(applicant&&!record) return <Page title="Applicant unavailable" intro="This application is missing or outside the assigned company scope.">{link('applicants','Return to authorized applicants')}</Page>
  if(!applicant) return <Page title="Company profile" intro="Lumen Quay · synthetic assigned-company identity. Profile editing, logo upload and external verification are not implemented.">
    <Card title="Company and recruitment contact"><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['Company','Lumen Quay'],['Company status',recruiter.status],['Recruiter',recruiter.name],['Designation',recruiter.designation],['Assigned drives',drives.length],['Approved institutions',recruiter.institutions.filter(i=>i.status==='Approved').length]].map(([label,value])=><div key={label}><dt className="text-sm text-secondary">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl></Card>
    <Card title="Institutional partnerships" description="Recruiters request participation; officers approve.">{recruiter.institutions.map(i=><p className="border-t border-line py-3" key={i.id}>{i.name} · <StatusBadge>{i.status}</StatusBadge></p>)}{link('institutions','Manage institutional relationships')}</Card>
    <p className="text-sm text-secondary">Industry, size, website, locations and logo are not available from the current company profile. No information is invented.</p>
  </Page>
  const drive=drives.find(d=>d.id===record.driveId)
  const interviews=state.student.interviews.filter(i=>i.applicationId===record.id)
  const results=recruiter.assessmentResults.filter(r=>r.applicationId===record.id)
  const evaluations=recruiter.evaluations.filter(e=>e.applicationId===record.id)
  const offers=state.student.offers.filter(o=>o.applicationId===record.id)
  return <Page title="Applicant details" intro="Assigned-company candidate record. Academic verification is institution-controlled; unlinked personal data is not inferred.">
    <Card title="Candidate and application"><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['Candidate',state.student.profile.name],['Application',record.id],['Assigned drive',drive?.title||'Unavailable'],['Department',state.student.departments[record.studentId]||'Not available'],['Current stage',drive?.rounds?.[record.stage]||'Not available'],['Application status',record.status]].map(([label,value])=><div key={label}><dt className="text-sm text-secondary">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl><div className="mt-4">{link('pipeline','Open recruitment pipeline')}</div></Card>
    <div className="grid gap-5 lg:grid-cols-2"><Card title="Recruitment timeline"><ol className="space-y-3 text-sm">{record.history.map((h,i)=><li className="border-l-2 border-line pl-3" key={`${h.at}-${i}`}>{date(h.at,true)} IST · {h.label}</li>)}</ol></Card>
      <Card title="Related recruitment records"><p className="text-sm">{results.length} assessment results · {interviews.length} interviews · {evaluations.length} evaluations · {offers.length} offers</p><div className="mt-4 flex flex-wrap gap-4 text-sm">{link('assessments','Assessments')}{link('interviews','Interviews')}{link('evaluations','Evaluations')}{link('offers','Offers')}</div><p className="mt-4 text-sm text-secondary">Private evaluation notes remain recruiter-only. Officer notes, unverified skills and resume files are not exposed here.</p></Card></div>
  </Page>
}
function Analytics() {
  const {state}=useRecruiter()
  const metrics=recruiterMetrics(state)
  return <Page title="Recruiter analytics" intro="Current assigned-company records; skill coverage and assessment scores are not hiring forecasts.">
    <BentoGrid><MetricCard className="lg:col-span-3" label="Applications" value={metrics.applications} note="Assigned drives"/>
      <MetricCard className="lg:col-span-3" label="Shortlisted" value={metrics.shortlisted} note="Human decisions"/>
      <MetricCard className="lg:col-span-3" label="Scheduled interviews" value={metrics.interviews} note="Current appointments"/>
      <MetricCard className="lg:col-span-3" label="Offers" value={metrics.offers} note={`${metrics.accepted} accepted · ${metrics.uniqueRecipients} unique recipients`}/></BentoGrid>
     <Card title="Drive activity" description="Counts per assigned company drive; no hiring probability or historical trend is inferred."><DataTable caption="Recruitment by drive" rows={state.recruiter.drives.map(d=>({id:d.id,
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
