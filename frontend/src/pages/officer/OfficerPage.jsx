import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState, MetricCard, StatusBadge, BentoGrid } from '../../components/ui/Display'
import { DataTable, Pagination } from '../../components/ui/DataTable'
import { FormField, SearchInput, Select } from '../../components/ui/Forms'
import { useDemo } from '../../features/demo/context'
import { useOfficer } from '../../features/officer/context'
import { companyFor, date, lpa } from '../../features/student/data'
import { now } from '../../features/student/data'
import { officerMetrics } from '../../features/recruiter/commands'
import { DashboardActionList, DashboardActivityList } from '../../components/shared/DashboardSections'
import ApprovalQueues from './ApprovalQueues'
import OfficerOperations from './OfficerOperations'
import WorkspacePage from '../../components/shared/WorkspacePage'
import AcademicEditor from './AcademicEditor'
import { StudentImport, Policies, Announcements } from './OfficerAdministration'
import { officerReport, officerReportCsv, officerReportTypes } from '../../features/officer/reports'
import OfficerDriveForm from './OfficerDriveForm'

const root = '/officer/'
const link = (path, text) => <Link className="text-link" to={`${root}${path}`}>{text}</Link>
const badge = value => <StatusBadge tone={['Verified', 'Approved', 'Published', 'Active'].includes(value) ? 'success' : ['Rejected', 'Correction required'].includes(value) ? 'error' : 'warning'}>{value}</StatusBadge>
const field = (label, value, set, values) => <FormField label={label}>{props => <Select {...props} value={value} onChange={e => set(e.target.value)}>{values.map(v => <option key={v} value={v}>{v}</option>)}</Select>}</FormField>
function Page({ title, intro, children }) { return <WorkspacePage title={title} intro={intro} context="Placement operations">{children}</WorkspacePage> }
function Directory({ title, intro, rows, columns, filters, caption, action, embedded = false }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const filtersId = `${caption.toLowerCase().replaceAll(' ', '-')}-filters`
  const matches = rows.filter(row => Object.values(row).some(value => typeof value === 'string' && value.toLowerCase().includes(query.toLowerCase())) && (!filters?.accept || filters.accept(row)))
  const count = Math.max(1, Math.ceil(matches.length / 8))
  const content = <>
    <div className="flex flex-wrap items-end gap-3"><div className="min-w-[min(100%,18rem)] flex-1"><label className="mb-2 block text-sm font-medium" htmlFor={`${caption}-search`}>Search {title.toLowerCase()}</label><SearchInput id={`${caption}-search`} value={query} onChange={e => { setQuery(e.target.value); setPage(1) }} /></div>{action}</div>
    <p className="text-sm text-secondary" aria-live="polite">{matches.length} {matches.length === 1 ? 'record' : 'records'} shown in this synthetic workspace{filters?.summary && ` · ${filters.summary}`}</p>
    {filters?.control && <><Button className="sm:hidden" variant="outline" aria-expanded={showFilters} aria-controls={filtersId} onClick={() => setShowFilters(!showFilters)}>{showFilters ? 'Hide filters' : 'Show filters'}{filters.active ? ` · ${filters.active} active` : ''}</Button>
      <div id={filtersId} className={`${showFilters ? 'flex' : 'hidden'} flex-wrap items-end gap-3 sm:flex`}>{filters.control(() => setPage(1))}<Button variant="ghost" onClick={() => { setQuery(''); filters.reset(); setPage(1) }}>Reset filters</Button></div></>}
    <section aria-label={caption} className="space-y-2">
      <DataTable caption={caption} rows={matches.slice((page - 1) * 8, page * 8)} columns={columns} />
      {count > 1 && <Pagination page={page} totalPages={count} onChange={setPage}/>}</section>
  </>
  return embedded ? content : <Page title={title} intro={intro}><div className="space-y-3">{content}</div></Page>
}
function Dashboard() {
  const { state } = useDemo()
  const students = state.officer.students.filter(s => !s.archived)
  const verified = students.filter(s => s.verification === 'Verified').length
  const pending = students.filter(s => s.verification !== 'Verified').length
  const metrics = officerMetrics(state)
  const drives = state.student.drives.filter(d => d.deadline >= '2027-02-14')
  const reviews = state.recruiter.drives.filter(d => ['Pending approval', 'Approved'].includes(d.status))
  const participation = state.recruiter.institutions.filter(i => i.status === 'Pending')
  const interviews = state.student.interviews.filter(i => i.status === 'Scheduled' && Date.parse(i.at) >= Date.parse(now))
  const activity = state.officer.activity.slice(0, 5).map(a => ({ ...a, at: a.at.includes('T') ? `${date(a.at, true)} IST` : a.at }))
  return <Page title="Officer dashboard" intro="Institutional command centre · synthetic, session-scoped records. Unavailable measures are not estimated.">
    <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
      <Card title="Administrative action centre" description="Working queues and direct links to the current records.">
        <DashboardActionList items={[
          ...(pending ? [{ to: '/officer/verification', label: `${pending} academic ${pending === 1 ? 'record needs' : 'records need'} review`, context: 'Verification' }] : []),
          ...(participation.length ? [{ to: '/officer/companies', label: `${participation.length} participation ${participation.length === 1 ? 'request' : 'requests'}`, context: 'Companies' }] : []),
          ...(reviews.length ? [{ to: '/officer/drives', label: `${reviews.length} drive ${reviews.length === 1 ? 'approval or publication' : 'approvals or publications'}`, context: 'Drives' }] : []),
          ...(interviews.length ? [{ to: '/officer/interviews', label: `${interviews.length} upcoming ${interviews.length === 1 ? 'interview' : 'interviews'}`, context: 'Calendar' }] : []),
        ]}/></Card>
      <Card title="Placement outcome" description="Unique students with accepted offers, not offers issued."><p className="text-3xl font-semibold tabular-nums">{metrics.placed} <span className="text-base font-normal text-secondary">placed</span></p><p className="mt-3 text-sm text-secondary">{metrics.offers} total offers · {metrics.uniqueRecipients} distinct recipients</p>{students.length > 0 && <p className="mt-1 text-sm text-secondary">{metrics.placed} / {students.length} registered records ({Math.round(metrics.placed / students.length * 100)}%). Current demo cohort only.</p>}</Card>
    </div>
    <BentoGrid><MetricCard className="lg:col-span-3" label="Registered students" value={students.length} note="Current officer records"/><MetricCard className="lg:col-span-3" label="Verified students" value={verified} note={`${pending} require review`}/><MetricCard className="lg:col-span-3" label="Open drive records" value={drives.length} note="Deadline on or after the fixed demo date"/><MetricCard className="lg:col-span-3" label="Company records" value={state.officer.companies.length} note="Synthetic institution directory"/></BentoGrid>
    <div className="grid gap-5 lg:grid-cols-2"><Card title="Academic verification by department" description="Counts from the officer directory; not placement rates."><DataTable caption="Verification by department" rows={[...new Set(students.map(s => s.department))].map(department => ({ id:department, department, registered: students.filter(s => s.department === department).length, verified: students.filter(s => s.department === department && s.verification === 'Verified').length }))} columns={[{key:'department',label:'Department'},{key:'registered',label:'Registered'},{key:'verified',label:'Verified'}]}/></Card>
      <Card title="Recent institutional activity" description="Current session only."><DashboardActivityList items={activity} empty="No officer actions recorded in this session." />{!activity.length && <div className="mt-2">{link('applications', 'Review current applications')}</div>}</Card></div>
    <p className="text-sm text-secondary">Eligible-student totals, historical placement trends and compensation distribution are not available from these officer records; no estimates are shown.</p>
  </Page>
}
function Students() {
  const { state, dispatch } = useOfficer()
  const [department, setDepartment] = useState('All departments')
  const [status, setStatus] = useState('All statuses')
  const records = state.students.filter(s => !s.archived)
  return <Directory title="Students" intro="Institution-controlled academic records. Verification actions update the shared demo session." caption="Student directory" rows={records}
    filters={{active: Number(department !== 'All departments') + Number(status !== 'All statuses'),
      summary: [department !== 'All departments' && department, status !== 'All statuses' && status].filter(Boolean).join(' · '),
      accept:s => (department === 'All departments' || s.department === department) && (status === 'All statuses' || s.verification === status),
      control: reset => <>{field('Department', department, v => {setDepartment(v);reset()}, ['All departments', ...new Set(records.map(s => s.department))])}{field('Verification', status, v => {setStatus(v);reset()}, ['All statuses', 'Verified', 'Pending', 'Correction required', 'Rejected'])}</>,
      reset:() => {setDepartment('All departments');setStatus('All statuses')}}}
    columns={[{key:'name',label:'Student',render:s => link(`students/${s.id}`, s.name)},{key:'registration',label:'Registration'},{key:'department',label:'Department'},{key:'cgpa',label:'CGPA'},{key:'verification',label:'Verification',render:s => badge(s.verification)},{key:'action',label:'Review',render:s => s.verification === 'Verified' ? 'Complete' : <Button variant="outline" onClick={() => dispatch({type:'verify',id:s.id})}>Verify {s.name}</Button>}]}/ >
}
function StudentDetail() {
  const { id } = useParams()
  const { state } = useOfficer()
  const student = state.students.find(s => s.id === id)
  if (!student) return <Unavailable title="Student not found" text="This record is not in the current synthetic officer directory." back="students"/>
  return <Page title={student.name} intro="Institution-controlled student record · synthetic data. Personal skills, application history and staff notes are not bound to this ID in this demonstration.">
    <Card title="Academic record" description="Verification state is maintained by the institution, not editable by the student."><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['Registration',student.registration],['Department',student.department],['Graduation year',student.year],['CGPA',student.cgpa],['Grade 10 (%)',student.grade10],['Grade 12 (%)',student.grade12],['Active backlogs',student.active],['Past backlogs',student.past],['Verification',badge(student.verification)]].map(([name,value]) => <div key={name}><dt className="text-sm text-secondary">{name}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl></Card>
    <AcademicEditor key={student.id} student={student} />
    <Card title="Administrative next step"><p className="text-sm text-secondary">Review the record against authorized evidence before verification; this development demo does not store evidence files.</p><div className="mt-4">{link('verification','Open verification workspace')}</div></Card>
    <Card title="Other student-managed information"><p className="text-sm text-secondary">Skills, projects, internships, certifications, applications, interviews and offers are not reliably linked to this officer record. No other student’s details are displayed here.</p></Card>
  </Page>
}
function Verification() {
  const { state, dispatch } = useOfficer()
  const [status, setStatus] = useState('Requires review')
  const [department, setDepartment] = useState('All departments')
  return <Page title="Academic verification" intro="Officer-controlled decisions and correction review update the shared synthetic record. Source documents are not stored in this demonstration.">
    <div className="flex flex-wrap items-end gap-3">{field('Status',status,setStatus,['Requires review','Verified','All records'])}{field('Department',department,setDepartment,['All departments',...new Set(state.students.map(s => s.department))])}</div>
    <DataTable caption="Academic verification queue" rows={state.students.filter(s => (status === 'All records' || (status === 'Verified' ? s.verification === 'Verified' : s.verification !== 'Verified')) && (department === 'All departments' || s.department === department))}
      columns={[{key:'name',label:'Student',render:s => link(`students/${s.id}`,s.name)},{key:'registration',label:'Registration'},{key:'department',label:'Department'},{key:'cgpa',label:'CGPA'},{key:'verification',label:'Status',render:s => badge(s.verification)},{key:'action',label:'Decision',render:s => s.verification === 'Verified' ? 'Verified' : <Button variant="outline" onClick={() => dispatch({type:'verify',id:s.id})}>Verify {s.name}</Button>}]}/>
    <p className="text-sm text-secondary">A verification decision updates local history. Compare the underlying record with authorized evidence outside this demo before any real approval.</p>
  </Page>
}
function Companies() {
  const { state } = useOfficer()
  return <Page title="Companies" intro="Synthetic institutional relationships and live participation review queue.">
    <ApprovalQueues type="participation"/>
    <Directory embedded title="Company directory" caption="Companies" rows={state.companies} columns={[{key:'name',label:'Company',render:c => link(`companies/${c.id}`,c.name)},{key:'industry',label:'Industry'},{key:'status',label:'Relationship',render:c => badge(c.status)}]}/>
  </Page>
}
function CompanyDetail() {
  const { id } = useParams()
  const { state } = useOfficer()
  const company = state.companies.find(c => c.id === id)
  if (!company) return <Unavailable title="Company not found" text="No matching company record in this session." back="companies"/>
  return <Page title={company.name} intro="Synthetic institutional directory entry; relationship history and drive statistics are not bound to this record."><Card title="Company profile"><dl className="grid gap-4 sm:grid-cols-2"><div><dt className="text-secondary">Industry</dt><dd>{company.industry}</dd></div><div><dt className="text-secondary">Relationship</dt><dd>{badge(company.status)}</dd></div></dl></Card><p>{link('companies','Back to company directory')}</p></Page>
}
function Drives() {
  const { state } = useDemo()
  return <Page title="Placement drives" intro="Published opportunities and recruiter-submitted review requests. Approval and publication update the shared synthetic session.">
    <ApprovalQueues type="drive"/>
    <Directory embedded title="Drive directory" caption="Placement drives" rows={state.student.drives} action={link('drives/create','Create staff drive')}
      columns={[{key:'title',label:'Opportunity',render:d => link(`drives/${d.id}`,d.title)},{key:'company',label:'Company',render:d => companyFor(d)?.name || 'Unknown'},{key:'deadline',label:'Deadline',render:d => date(d.deadline)},{key:'annual',label:'Annual compensation',render:d => lpa(d.annual)},{key:'status',label:'Record',render:() => badge('Published')}]}/>
  </Page>
}
function DriveDetail({ edit }) {
  const { id } = useParams()
  const { state } = useDemo()
  const published = state.student.drives.find(d => d.id === id)
  const drive = published || state.recruiter.drives.find(d => d.id === id)
  if (!drive) return <Unavailable title="Drive not found" text="No matching drive in this session." back="drives"/>
  if (edit) return published ? <OfficerDriveForm key={drive.id} drive={drive}/> :
    <Unavailable title="Drive not published" text="Submit and publish this recruiter draft before revising its terms." back="drives"/>
  return <Page title={drive.title} intro="Current synthetic opportunity terms. Recruiter approvals and publication happen in the drive review queue.">
    <Card title="Opportunity and eligibility"><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['Company',companyFor(drive)?.name || 'Unknown'],['Location',drive.location || 'Not provided'],['Annual compensation',lpa(drive.annual)],['Deadline',date(drive.deadline)],['Minimum CGPA',drive.criteria?.cgpa ?? 'Not provided'],['Maximum active backlogs',drive.criteria?.active ?? 'Not provided'],['Eligible departments',drive.criteria?.departments?.join(', ') || 'Not provided'],['Publication',drive.status || 'Demo published record']].map(([name,value]) => <div key={name}><dt className="text-sm text-secondary">{name}</dt><dd className="mt-1">{value}</dd></div>)}</dl></Card>
    <Card title="Recruitment stages">{drive.rounds?.length ? <ol className="list-decimal space-y-2 pl-5">{drive.rounds.map(round => <li key={round}>{round}</li>)}</ol> : <p className="text-secondary">No stage details recorded.</p>}</Card>
    <div className="flex flex-wrap gap-4">{link('drives','Back to drive review queue')}{published && link(`drives/${id}/edit`,'Edit published terms')}</div>
  </Page>
}
function Unavailable({ title, text, back = 'dashboard' }) {
  return <Page title={title} intro="Development-only officer workspace."><Card><EmptyState title="Not available in this demonstration" description={text} action={link(back,`Back to ${back === 'dashboard' ? 'dashboard' : back}`)}/></Card></Page>
}
function Reports() {
  const { state } = useDemo()
  const [type, setType] = useState('students')
  const [department, setDepartment] = useState('')
  const report = officerReport(state, { type, department })
  function exportReport() {
    const url = URL.createObjectURL(new Blob([officerReportCsv(report.columns, report.rows)], {type:'text/csv;charset=utf-8'}))
    const anchor = document.createElement('a')
    anchor.href=url; anchor.download=`placesync-officer-${type}.csv`; anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  const sample = [{id:'sample-student',student:'Mira Vale',department:'Computer Science',status:'Verified'}]
  const csv = 'Student,Department,Status\nMira Vale,Computer Science,Verified'
  function download() { const url = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); const anchor = document.createElement('a');anchor.href=url;anchor.download='placesync-sample-report.csv';anchor.click();URL.revokeObjectURL(url) }
  return <Page title="Reports" intro="Filtered synthetic workspace exports. No institutional history or production database reports are available.">
    <Card title="Current workspace report" description="One shared projection supplies table and CSV; only the represented student has recruitment records.">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <FormField label="Report type">{props => <Select {...props} value={type} onChange={event => setType(event.target.value)}>
          {Object.entries(officerReportTypes).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</Select>}</FormField>
        <FormField label="Department">{props => <Select {...props} value={department} onChange={event => setDepartment(event.target.value)}>
          <option value="">All departments</option><option>Computer Science</option><option>Electronics</option></Select>}</FormField>
        <Button disabled={!report.rows.length} onClick={exportReport}>Download current CSV</Button>
        <Button variant="outline" onClick={() => window.print()}>Print report</Button>
      </div>
      <p role="status" className="mb-3">{report.rows.length} current {report.rows.length === 1 ? 'record' : 'records'} · {officerReportTypes[type]}</p>
      <DataTable caption="Current officer report preview" rows={report.rows}
        columns={report.columns.map(column => ({ key:column.id,label:column.label }))}/>
    </Card>
    <Card title="Sample preview" description="Historical one-row example retained for comparison. Not an institutional report."><DataTable caption="Sample report preview" rows={sample} columns={[{key:'student',label:'Student'},{key:'department',label:'Department'},{key:'status',label:'Verification'}]}/><div className="mt-4 flex flex-wrap gap-3"><Button onClick={download}>Download sample CSV</Button></div></Card>
  </Page>
}
function Notifications() {
  const { state, dispatch } = useOfficer()
  const [onlyUnread, setOnlyUnread] = useState(false)
  const visible = state.notifications.filter(n => !onlyUnread || !n.read)
  return <Page title="Officer notifications" intro="Synthetic administrative alerts; read state lasts only in this session.">
    <div className="flex flex-wrap items-center gap-3"><Button variant="outline" onClick={() => setOnlyUnread(!onlyUnread)} aria-pressed={onlyUnread}>{onlyUnread ? 'Show all' : 'Show unread only'}</Button><Button variant="outline" onClick={() => dispatch({type:'markOfficerRead'})}>Mark all as read</Button></div>
    <Card title={`${visible.length} ${onlyUnread ? 'unread' : 'total'} notifications`}>{visible.length ? visible.map(n => <div key={n.id} className="flex flex-wrap items-start justify-between gap-3 border-b border-line py-3"><div><p className={n.read ? '' : 'font-semibold'}>{n.title}</p><p className="text-xs text-secondary">{n.category} · fixed demo date: 14 February 2027</p></div>{badge(n.read ? 'Read' : 'Unread')}</div>) : <EmptyState title="No notifications match" description="Try showing all notifications."/>}</Card>
  </Page>
}
function Analytics() {
  const { state } = useDemo()
  const metrics = officerMetrics(state)
  const statuses = ['Accepted','Declined','Pending'].map(status => ({id:status,status,count:state.student.offers.filter(o => o.status === status).length}))
  return <Page title="Placement analytics" intro="Current synthetic session only. Historical cohorts and compensation distributions are not available."><BentoGrid><MetricCard className="lg:col-span-4" label="Offers issued" value={metrics.offers} note="All received offers, including decided"/><MetricCard className="lg:col-span-4" label="Distinct recipients" value={metrics.uniqueRecipients} note="Unique students, not offer rows"/><MetricCard className="lg:col-span-4" label="Currently placed" value={metrics.placed} note="Students with accepted offers"/></BentoGrid><Card title="Offer outcome distribution" description="Counts from the same shared offer records; a student can receive more than one offer."><DataTable caption="Offer outcomes" rows={statuses} columns={[{key:'status',label:'Response'},{key:'count',label:'Offers'}]}/></Card><p className="text-sm text-secondary">Department placement rates, historical trends, recruitment conversion and skill demand are unavailable from this dataset. No inferred statistics are presented.</p></Page>
}
export default function OfficerPage({ route }) {
  if (['applications','recruitment','interviews','offers'].includes(route)) return <OfficerOperations route={route}/>
  if (route === 'dashboard') return <Dashboard/>
  if (route === 'students') return <Students/>
  if (route === 'students/detail') return <StudentDetail/>
  if (route === 'verification') return <Verification/>
  if (route === 'companies') return <Companies/>
  if (route === 'companies/detail') return <CompanyDetail/>
  if (route === 'drives') return <Drives/>
  if (route === 'drives/detail' || route === 'drives/edit') return <DriveDetail edit={route === 'drives/edit'}/>
  if (route === 'analytics') return <Analytics/>
  if (route === 'reports') return <Reports/>
  if (route === 'drives/create') return <OfficerDriveForm/>
  if (route === 'notifications') return <Notifications/>
  if (route === 'students/import') return <StudentImport/>
  if (route === 'policies') return <Policies/>
  if (route === 'announcements') return <Announcements/>
  const unavailable = {
    settings:['Officer settings','Institutional preferences and account management require a future authenticated service. The shared theme switcher remains available in the sidebar.'],
    missing:['Page not found','This officer route or record does not exist in the demonstration.'],
  }
  const [title,text,back] = unavailable[route] || ['Officer workspace','This operation is not implemented in the current demonstration.']
  return <Unavailable title={title} text={text} back={back}/>
}
