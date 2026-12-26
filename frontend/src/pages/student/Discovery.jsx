import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState, StatusBadge } from '../../components/ui/Display'
import { DataTable, Pagination } from '../../components/ui/DataTable'
import { SearchInput } from '../../components/ui/Forms'
import { academics, companyFor, date, driveById, drives, lpa, now } from '../../features/student/data'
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
  return <Card><p aria-live="polite" className="mb-3 text-muted">{rows.length} matching records</p>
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
  const query = useQuery()
  const { get } = query
  const allDrives = state.drives || drives
  const allowed = new Set(accessibleDrives(state).map(d => d.id))
  const rows = allDrives.filter(d => {
    const days = (Date.parse(d.deadline) - Date.parse(now)) / 86400000
    return includesSearch(d, get('q')) && (!get('role') || d.role === get('role')) && (!get('location') || d.location === get('location')) &&
      (!get('type') || d.type === get('type')) && (!get('eligibility') || allowed.has(d.id) === (get('eligibility') === 'Eligible and open')) &&
      (!get('pay') || (get('pay') === 'Under 9 LPA' ? d.annual < 900000 : d.annual >= 900000)) &&
      (!get('deadline') || (get('deadline') === 'Closed' ? days < 0 : days >= 0 && days <= Number(get('deadline'))))
  }).sort((a, b) => {
    if (get('sort') === 'Highest compensation') return b.annual - a.annual
    if (get('sort') === 'Company name') return companyFor(a).name.localeCompare(companyFor(b).name)
    return Number(openDrive(b)) - Number(openDrive(a)) || a.deadline.localeCompare(b.deadline)
  })
  return <Page title="Placement drives" intro="Explore fictional openings, compare requirements and check application deadlines. Annual compensation includes variable pay.">
    <Card><SearchInput label="Search company or role" placeholder="Search company or role" value={get('q')} onChange={e => query.change('q', e.target.value)} />
      <div className="my-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Filter label="Eligibility" name="eligibility" values={['Eligible and open', 'Restricted or closed']} query={query} />
        {['role', 'location', 'type'].map((key, i) => <Filter key={key} name={key} label={['Job role', 'Location', 'Employment type'][i]} values={[...new Set(allDrives.map(d => d[key]))]} query={query} />)}
        <Filter name="pay" label="Compensation range" values={['Under 9 LPA', '9 LPA and above']} query={query} />
        <Filter name="deadline" label="Deadline" values={[[7, 'Within 7 days'], [14, 'Within 14 days'], 'Closed']} query={query} />
        <Choice label="Sort drives" value={get('sort')} options={[[ '', 'Nearest open deadline'], 'Highest compensation', 'Company name']} onChange={v => query.change('sort', v)} />
      </div><Button variant="ghost" onClick={query.clear}>Clear filters</Button></Card>
    <ListResults title="Placement drives" rows={rows} query={query} columns={[
      { key: 'title', label: 'Opportunity', render: d => <><StudentLink path={`drives/${d.id}`}>{companyFor(d).name}</StudentLink><p>{d.title}</p></> },
      { key: 'location', label: 'Terms', render: d => <>{lpa(d.annual)}<p>{d.location} · {d.type}</p></> },
      { key: 'skills', label: 'Required skills', render: d => d.skills.map(skillName).join(', ') || 'None specified' },
      { key: 'deadline', label: 'Closes (IST)', render: d => date(d.deadline) },
      { key: 'fit', label: 'Access', render: d => <StatusBadge tone={allowed.has(d.id) ? 'success' : 'neutral'}>{!openDrive(d) ? 'Closed' : allowed.has(d.id) ? 'Eligible' : 'Restricted'}</StatusBadge> },
      { key: 'app', label: 'Application', render: d => state.applications.find(a => a.driveId === d.id)?.status || 'Not applied' },
    ]} />
  </Page>
}
export function DrivePage() {
  const { driveId } = useParams()
  const { state } = useStudent()
  const item = state.drives?.find(d => d.id === driveId) || driveById(driveId)
  if (!item) return <Missing title="Drive not found" path="drives" />
  const block = applyBlock(state, item)
  const app = state.applications.find(a => a.driveId === driveId)
  return <Page title={item.title} intro={`${companyFor(item).name} · ${item.location} · ${item.type}`}>
    <Card title="Opportunity brief"><p>{companyFor(item).overview} {item.description}</p><p className="my-3 font-semibold">{lpa(item.annual)} · Annual INR</p>
      <p>Skills: {item.skills.map(skillName).join(', ') || 'None specified'}</p><p>Open {date(item.opened)} through {date(item.deadline, true)} IST.</p></Card>
    <Card title="Explainable eligibility"><p className="mb-4">Verified record · {eligible(item) ? 'Academic criteria met' : 'Academic restrictions apply'}. Application deadlines and offer policy are checked separately.</p><Criteria record={academics} drive={item} /></Card>
    <Card title="Recruitment rounds"><ol className="list-decimal space-y-2 pl-5">{item.rounds.map(r => <li key={r}>{r}</li>)}</ol></Card>
    <Card title="Application instructions"><p className="mb-3">Review the criteria, then confirm to add one application to your demo workspace. No information is sent to the company.</p>
      <Confirm label="Apply in demo" disabled={!!block} action={{ type: 'apply', id: item.id }} feedback="Demo application added. Nothing was submitted.">Add an application for {item.title} at {companyFor(item).name}?</Confirm>
      {block && <p className="mt-2 text-muted">{block}</p>}{app && <StudentLink path={`applications/${app.id}`}>View application timeline</StudentLink>}</Card>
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
    <Card title="Recruitment timeline"><ol className="divide-y divide-line">{drive.rounds.map((round, index) => {
      let status = 'Upcoming'
      if (index < app.stage || app.status === 'Offered') status = 'Completed'
      else if (index === app.stage) status = app.status === 'Active' ? 'Current' : app.status
      else if (app.status !== 'Active') status = 'Not reached'
      return <li key={round} className="flex flex-wrap justify-between gap-2 py-3"><span>{index + 1}. {round}</span><StatusBadge>{status}</StatusBadge></li>
    })}</ol><p className="mt-3">Next action: {nextAction(app, drive)}</p></Card>
    <Card title="Status history"><ol className="space-y-2">{app.history.map((h, i) => <li key={i}>{date(h.at, true)} IST · {h.label}</li>)}</ol></Card>
    <Card title="Linked interviews">{interviews.length ? interviews.map(i => <p key={i.id}>{drive.rounds[i.round]} · {date(i.at, true)} IST · {i.venue} · {i.status}</p>) : 'No interviews recorded.'}</Card>
    <div className="flex flex-wrap items-center gap-4"><StudentLink path={`drives/${drive.id}`}>View placement drive</StudentLink>
      {app.status === 'Active' && <Confirm label="Withdraw application" action={{ type: 'withdraw', id: app.id }} feedback="Application withdrawn in the demo.">Retain this timeline, cancel scheduled interviews and prevent reapplication to this drive?</Confirm>}</div>
  </Page>
}
