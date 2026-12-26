import { BentoGrid, Card, MetricCard, ProgressBar } from '../../components/ui/Display'
import { useStudent } from '../../features/student/context'
import { companyFor, date, driveById, drives, roles } from '../../features/student/data'
import { accessibleDrives, applyBlock, completeFields, coverage, openDrive, requiredProfile, upcoming } from '../../features/student/rules'
import { Page, StudentLink } from '../../features/student/UI'

export default function Dashboard() {
  const { state } = useStudent()
  const { applications, offers, profile } = state
  const open = (state.drives || drives).filter(openDrive).sort((a,b) => a.deadline.localeCompare(b.deadline))
  const available = accessibleDrives(state)
  const recommended = available.filter(d => !applyBlock(state, d) && d.role === profile.preferredRole)
  const matched = coverage(roles[profile.preferredRole] || [], state.skills)
  const distribution = Object.groupBy(applications, a => a.status)
  const activity = applications.flatMap(a => a.history.map(h => ({ ...h, id: a.id, company: companyFor(state.drives?.find(d=>d.id===a.driveId) || driveById(a.driveId))?.name || 'Company' }))).sort((a,b) => b.at.localeCompare(a.at))
  return <Page title={`Good morning, ${profile.name.split(' ')[0]}.`} intro="Your placement overview, calculated from the current demo workspace.">
    <BentoGrid>{[
      ['Available drives', open.length, 'Accepting applications'], ['Eligible drives', available.length, 'Open, academically eligible and policy permitted'],
      ['Active applications', applications.filter(a => a.status === 'Active').length, 'In a recruitment process'],
      ['Upcoming interviews', upcoming(state).length, 'Scheduled after the demo clock'], ['Offers received', offers.length, 'Includes decided offers'],
    ].map(([label, value, note]) => <MetricCard key={label} className="span-4" {...{ label, value, note }} />)}
      <Card title="Profile completion" className="span-4"><ProgressBar label={`${completeFields(profile).length} of ${requiredProfile.length} fields`} value={Math.round(completeFields(profile).length / requiredProfile.length * 100)} /><StudentLink path="profile">Review checklist</StudentLink></Card>
      <Card title="Recommended opportunities" className="span-8">{recommended.length ? recommended.map(d => <div key={d.id}><StudentLink path={`drives/${d.id}`}>{companyFor(d).name} · {d.title}</StudentLink>
        <p className="mt-1 text-muted">Meets requirements · matches preferred role · not yet applied</p></div>) : <p>No open, unsubmitted drives currently match your preferred role.</p>}<div className="mt-4"><StudentLink path="drives">Explore all drives</StudentLink></div></Card>
      <Card title="Skill coverage" className="span-4"><ProgressBar label={`${matched.matched.length}/${matched.required.length} · ${profile.preferredRole} requirements`} value={matched.percent ?? 0} />
        <p className="mt-2 text-muted">Self-reported skills, not a hiring forecast.</p><StudentLink path="skill-gap">Inspect matches</StudentLink></Card>
      <Card title="Application status distribution" className="span-4"><dl>{Object.entries(distribution).map(([status, entries]) => <div key={status} className="flex justify-between border-b border-line py-2"><dt>{status}</dt><dd>{entries.length}</dd></div>)}</dl></Card>
      <Card title="Upcoming deadlines" className="span-4"><ul className="space-y-3">{open.slice(0, 3).map(d => <li key={d.id}>{date(d.deadline)} · <StudentLink path={`drives/${d.id}`}>{companyFor(d).name}</StudentLink></li>)}</ul></Card>
      <Card title="Recent activity" className="span-4"><ul className="space-y-3">{activity.slice(0, 3).map((h,i) => <li key={i}>{date(h.at)} · <StudentLink path={`applications/${h.id}`}>{h.company}: {h.label}</StudentLink></li>)}</ul></Card>
    </BentoGrid>
    <Card title="Explore a decision"><div className="flex flex-wrap gap-5"><StudentLink path="eligibility-simulator">Simulate academic changes</StudentLink><StudentLink path="skill-gap">Compare skills</StudentLink><StudentLink path="policy-simulator">Explore offer policies</StudentLink></div></Card>
  </Page>
}
