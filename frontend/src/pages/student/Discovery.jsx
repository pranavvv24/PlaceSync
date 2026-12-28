import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState, StatusBadge } from '../../components/ui/Display'
import { DataTable, Pagination } from '../../components/ui/DataTable'
import { SearchInput } from '../../components/ui/Forms'
import { companyFor, date, driveById, drives, lpa, now } from '../../features/student/data'
import { accessibleDrives, applyBlock, eligible, openDrive, skillName, upcoming } from '../../features/student/rules'
import { useStudent } from '../../features/student/context'
import { Choice, Confirm, Criteria, Missing, Page, StudentLink } from '../../features/student/UI'

function useQuery() {
  const [params, set] = useSearchParams()
  function change(key, value) {
    // BrowserRouter writes history before its transition renders. Merge against
    // the latest URL so two quick control changes cannot overwrite each other.
    const next = new URLSearchParams(window.location.search)
    if (key !== 'page') next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    set(next, { replace: true })
  }
  return { get: key => params.get(key) || '', change, clear: () => set({}, { replace: true }) }
}
function ListResults({ title, rows, columns, query }) {
  const pages = Math.ceil(rows.length / 3)
  const page = Math.min(pages, Math.max(1, parseInt(query.get('page'), 10) || 1))
  return <Card className="student-results"><p aria-live="polite" className="mb-3 font-medium">{rows.length} matching records</p>
    {rows.length > 0 && <p className="mb-2 text-[length:var(--text-support)] text-secondary sm:hidden">Scroll the table sideways for more columns.</p>}
    {rows.length ? <><DataTable caption={title} rows={rows.slice((page - 1) * 3, page * 3)} columns={columns} />
      <Pagination page={page} totalPages={pages} onChange={n => query.change('page', String(n))} /></> :
      <EmptyState title="No matching records" description="Try another search or clear the filters." action={<Button variant="outline" onClick={query.clear}>Show all records</Button>} />}</Card>
}
function Filter({ label, name, values, query }) {
  return <Choice label={label} value={query.get(name)} onChange={v => query.change(name, v)} options={[['', 'All'], ...values]} />
}
function includesSearch(d, query) {
  return `${companyFor(d).name} ${d.title}`.toLowerCase().includes(query.trim().toLowerCase())
}
export function DrivesPage() {
  const { state } = useStudent()
  const academics = state.academics
  const [showFilters, setShowFilters] = useState(false)
  const query = useQuery()
  const { get } = query
  const allDrives = state.drives || drives
  const allowed = new Set(accessibleDrives(state).map(d => d.id))
  const rows = allDrives.filter(d => {
    const days = (Date.parse(d.deadline) - Date.parse(now)) / 86400000
    return includesSearch(d, get('q')) && (!get('company') || companyFor(d).name === get('company')) &&
      (!get('department') || d.criteria.departments?.includes(get('department'))) &&
      (!get('role') || d.role === get('role')) && (!get('location') || d.location === get('location')) &&
      (!get('type') || d.type === get('type')) && (!get('eligibility') || allowed.has(d.id) === (get('eligibility') === 'Eligible and open')) &&
      (!get('pay') || (get('pay') === 'Under 9 LPA' ? d.annual < 900000 : d.annual >= 900000)) &&
      (!get('deadline') || (get('deadline') === 'Closed' ? days < 0 : days >= 0 && days <= Number(get('deadline'))))
  }).sort((a, b) => {
    if (get('sort') === 'Highest compensation') return b.annual - a.annual
    if (get('sort') === 'Company name') return companyFor(a).name.localeCompare(companyFor(b).name)
    return Number(openDrive(b)) - Number(openDrive(a)) || a.deadline.localeCompare(b.deadline)
  })
  return <Page title="Placement drives" intro="Explore fictional openings, compare requirements and check application deadlines. Annual compensation includes variable pay.">
    <Card><div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
      <SearchInput label="Search company or role" placeholder="Search company or role" value={get('q')} onChange={e => query.change('q', e.target.value)} />
      <Choice label="Sort drives" value={get('sort')} options={[[ '', 'Nearest open deadline'], 'Highest compensation', 'Company name']} onChange={v => query.change('sort', v)} /></div>
      <div className="mt-3 flex flex-wrap items-center gap-3"><Button className="sm:hidden" variant="outline" aria-expanded={showFilters} aria-controls="drive-filters"
        onClick={() => setShowFilters(!showFilters)}>{showFilters ? 'Hide filters' : 'More filters'}{['company','department','eligibility','role','location','type','pay','deadline'].filter(k => get(k)).length ? ` (${['company','department','eligibility','role','location','type','pay','deadline'].filter(k => get(k)).length} active)` : ''}</Button>
        <Button variant="ghost" onClick={query.clear}>Clear filters</Button></div>
      <div id="drive-filters" className={`mt-4 gap-3 sm:grid-cols-2 xl:grid-cols-4 ${showFilters ? 'grid' : 'hidden sm:grid'}`}>
        <Filter label="Eligibility" name="eligibility" values={['Eligible and open', 'Restricted or closed']} query={query} />
        <Filter label="Company" name="company" values={[...new Set(allDrives.map(d => companyFor(d).name))]} query={query} />
        <Filter label="Eligible department" name="department" values={[...new Set(allDrives.flatMap(d => d.criteria.departments || []))]} query={query} />
        {['role', 'location', 'type'].map((key, i) => <Filter key={key} name={key} label={['Job role', 'Location', 'Employment type'][i]} values={[...new Set(allDrives.map(d => d[key]))]} query={query} />)}
        <Filter name="pay" label="Compensation range" values={['Under 9 LPA', '9 LPA and above']} query={query} />
        <Filter name="deadline" label="Deadline" values={[[7, 'Within 7 days'], [14, 'Within 14 days'], 'Closed']} query={query} />
      </div></Card>
    <ListResults title="Placement drives" rows={rows} query={query} columns={[
       { key: 'title', label: 'Opportunity', render: d => <><StudentLink path={`drives/${d.id}`}>{companyFor(d).name}</StudentLink><p className="font-medium">{d.title}</p></> },
      { key: 'location', label: 'Terms', render: d => <>{lpa(d.annual)}<p>{d.location} · {d.type}</p></> },
      { key: 'skills', label: 'Required skills', render: d => d.skills.map(skillName).join(', ') || 'None specified' },
      { key: 'deadline', label: 'Closes (IST)', render: d => date(d.deadline) },
       { key: 'fit', label: 'Access', render: d => <StatusBadge tone={allowed.has(d.id) ? 'success' : 'neutral'}>{!openDrive(d) ? 'Closed' : allowed.has(d.id) ? 'Eligible' : !academics.verified ? 'Verification pending' : 'Restricted'}</StatusBadge> },
      { key: 'app', label: 'Application', render: d => state.applications.find(a => a.driveId === d.id)?.status || 'Not applied' },
    ]} />
  </Page>
}
export function DrivePage() {
  const { driveId } = useParams()
  const { state } = useStudent()
  const academics = state.academics
  const item = state.drives?.find(d => d.id === driveId) || driveById(driveId)
  if (!item) return <Missing title="Drive not found" path="drives" />
  const block = applyBlock(state, item)
  const app = state.applications.find(a => a.driveId === driveId)
  return <Page title={item.title} intro={`${companyFor(item).name} · ${item.location} · ${item.type}`}>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card title="Company and role"><p className="text-muted">{companyFor(item).overview}</p><h3 className="mt-4">Responsibilities</h3><p>{item.description}</p>
        <h3 className="mt-4">Required skills</h3><p>{item.skills.map(skillName).join(', ') || 'None specified'}</p>
        <p className="mt-2 text-muted">Preferred skills are not specified for this demonstration opening.</p></Card>
      <Card title="Terms and important dates"><dl className="space-y-3">
        <div><dt className="text-secondary">Annual compensation</dt><dd className="font-semibold">{lpa(item.annual)}</dd></div>
        <div><dt className="text-secondary">Location and employment</dt><dd>{item.location} · {item.type}</dd></div>
        <div><dt className="text-secondary">Applications open</dt><dd>{date(item.opened, true)} IST</dd></div>
        <div><dt className="text-secondary">Apply by</dt><dd>{date(item.deadline, true)} IST</dd></div>
      </dl></Card>
    </div>
    <Card title="Explainable eligibility"><div className="flex flex-wrap items-center gap-3">
      <StatusBadge tone={block ? 'warning' : 'success'}>{!academics.verified ? 'Verification pending' : !openDrive(item) ? 'Closed' : eligible(item, academics) ? block ? 'Restricted by policy or prior application' : 'Eligible' : 'Academic criteria not met'}</StatusBadge>
      <span className="text-muted">{eligible(item, academics) ? 'Academic criteria met. ' : 'Academic restrictions apply. '}{block || 'Verified academics, open deadline and sample campus policy permit an application.'}</span></div>
      <p className="my-4">Review the criteria, then confirm a local demo application. Nothing is sent to the company.</p>
      <div className="flex flex-wrap items-center gap-4"><Confirm label="Apply in demo" disabled={!!block} action={{ type: 'apply', id: item.id }} feedback="Demo application added. Nothing was submitted.">Add an application for {item.title} at {companyFor(item).name}?</Confirm>
        {app && <StudentLink path={`applications/${app.id}`}>View application timeline</StudentLink>}</div></Card>
    <Card title="Academic eligibility" description="Verified institution record; a hypothetical change here never edits it."><Criteria record={academics} drive={item} /></Card>
    <Card title="Recruitment stages"><ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{item.rounds.map((r, index) => <li key={r} className="border-l-2 border-line pl-3"><span className="text-secondary">{index + 1}. </span>{r}</li>)}</ol></Card>
  </Page>
}
function nextAction(a, drive) {
  if (a.status === 'Offered') return 'Review offer in Job offers'
  if (a.status !== 'Active') return 'No further action'
  return a.stage === 0 ? 'Await eligibility screening' : `Prepare for ${drive.rounds[a.stage].toLowerCase()}`
}
export function ApplicationsPage() {
  const { state } = useStudent()
  const query = useQuery()
  const resolve = id => state.drives?.find(d => d.id === id) || driveById(id)
  const rows = state.applications.filter(a => resolve(a.driveId) && includesSearch(resolve(a.driveId), query.get('q')) && (!query.get('status') || a.status === query.get('status')))
    .sort((a, b) => query.get('sort') === 'Company name' ? companyFor(resolve(a.driveId)).name.localeCompare(companyFor(resolve(b.driveId)).name) : b.at.localeCompare(a.at))
  return <Page title="My applications" intro="Follow each drive’s recruitment stages and your next action.">
    <Card><div className="grid items-end gap-3 sm:grid-cols-3"><SearchInput label="Search applications" placeholder="Company or role" value={query.get('q')} onChange={e => query.change('q', e.target.value)} />
      <Filter label="Application status" name="status" values={['Active', 'Withdrawn', 'Offered', 'Unsuccessful']} query={query} />
      <Choice label="Sort applications" options={[[ '', 'Latest applied'], 'Company name']} value={query.get('sort')} onChange={v => query.change('sort', v)} /></div></Card>
    <ListResults title="My applications" rows={rows} query={query} columns={[
      { key: 'drive', label: 'Opportunity', render: a => <StudentLink path={`applications/${a.id}`}>{companyFor(resolve(a.driveId)).name} · {resolve(a.driveId).title}</StudentLink> },
      { key: 'at', label: 'Applied', render: a => date(a.at) }, { key: 'status', label: 'Status' },
      { key: 'stage', label: 'Stage', render: a => resolve(a.driveId).rounds[a.stage] },
      { key: 'action', label: 'Next action', render: a => nextAction(a, resolve(a.driveId)) },
      { key: 'interview', label: 'Next interview (IST)', render: a => { const i = upcoming(state).find(iv => iv.applicationId === a.id); return i ? date(i.at, true) : 'None scheduled' } },
    ]} /></Page>
}
export function ApplicationPage() {
  const { applicationId } = useParams()
  const { state } = useStudent()
  const app = state.applications.find(a => a.id === applicationId)
  if (!app) return <Missing title="Application not found" path="applications" />
  const drive = state.drives?.find(d => d.id === app.driveId) || driveById(app.driveId)
  const interviews = state.interviews.filter(i => i.applicationId === app.id)
  return <Page title="Application timeline" intro={`${companyFor(drive).name} · ${drive.title} · ${app.status}`}>
    <Card title="Current position" action={<StatusBadge tone={app.status === 'Active' ? 'info' : 'neutral'}>{app.status}</StatusBadge>}>
      <p className="font-medium">Next action: {nextAction(app, drive)}</p><p className="mt-2 text-muted">Applied {date(app.at, true)} IST · Stages are milestones, not a completion percentage.</p>
      <div className="mt-3 flex flex-wrap gap-4"><StudentLink path={`drives/${drive.id}`}>View placement drive</StudentLink>
      {app.status === 'Active' && <Confirm label="Withdraw application" action={{ type: 'withdraw', id: app.id }} feedback="Application withdrawn in the demo.">Retain this timeline, cancel scheduled interviews and prevent reapplication to this drive?</Confirm>}</div></Card>
    <div className="grid items-start gap-5 lg:grid-cols-2"><Card title="Recruitment stages"><ol className="divide-y divide-line">{drive.rounds.map((round, index) => {
      let status = 'Upcoming'
      if (index < app.stage || app.status === 'Offered') status = 'Completed'
      else if (index === app.stage) status = app.status === 'Active' ? 'Current' : app.status
      else if (app.status !== 'Active') status = 'Not reached'
      return <li key={round} className="flex flex-wrap justify-between gap-2 py-3"><span>{index + 1}. {round}</span><StatusBadge>{status}</StatusBadge></li>
     })}</ol></Card>
    <Card title="Status history"><ol className="space-y-3">{app.history.map((h, i) => <li key={i} className="border-l-2 border-line pl-3"><span className="text-[length:var(--text-support)] text-secondary">{date(h.at, true)} IST</span><p>{h.label}</p></li>)}</ol></Card></div>
    <Card title="Linked interviews">{interviews.length ? interviews.map(i => <p key={i.id} className="py-2">{drive.rounds[i.round]} · {date(i.at, true)} IST · {i.venue} · <StatusBadge>{i.status}</StatusBadge></p>) : 'No interviews recorded.'}</Card>
  </Page>
}
