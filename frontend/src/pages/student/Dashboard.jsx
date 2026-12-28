import { BentoGrid, Card, MetricCard, ProgressBar, StatusBadge } from '../../components/ui/Display'
import { useStudent } from '../../features/student/context'
import { companyFor, date, driveById, drives, lpa, roles } from '../../features/student/data'
import { accessibleDrives, applyBlock, completeFields, coverage, openDrive, requiredProfile, skillName, upcoming } from '../../features/student/rules'
import { Page, StudentLink } from '../../features/student/UI'

export default function Dashboard() {
  const { state } = useStudent()
  const academics = state.academics
  const { applications, offers, profile } = state
  const open = (state.drives || drives).filter(openDrive).sort((a, b) => a.deadline.localeCompare(b.deadline))
  const available = accessibleDrives(state)
  const recommended = available.filter(d => !applyBlock(state, d) && d.role === profile.preferredRole)
  const matched = coverage(roles[profile.preferredRole] || [], state.skills)
  const missing = matched.missing.map(skillName)
  const completion = completeFields(profile).length
  const interviews = upcoming(state)
  const pendingOffers = offers.filter(o => o.status === 'Pending')
  const distribution = Object.groupBy(applications, a => a.status)
  const activity = applications.flatMap(a => a.history.map(h => ({
    ...h, id: a.id, company: companyFor(state.drives?.find(d => d.id === a.driveId) || driveById(a.driveId))?.name || 'Company',
  }))).sort((a, b) => b.at.localeCompare(a.at))

  return <Page title={`Good morning, ${profile.name.split(' ')[0]}.`} intro={`${academics.verified ? 'Verified' : 'Verification pending for'} ${academics.degree} · ${academics.department} · Class of ${academics.year} · CGPA ${academics.cgpa}. Your placement overview uses fictional workspace records.`}>
    <BentoGrid>
      <Card title="Next opportunity" description="Open, academically eligible, policy permitted and matched to your preferred role." className="span-8">
        {recommended.length ? recommended.slice(0, 2).map(d => <div key={d.id} className="border-b border-line py-3 first:pt-0 last:border-0">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><StudentLink path={`drives/${d.id}`}>{companyFor(d).name} · {d.title}</StudentLink>
            <p className="mt-1 text-muted">{d.location} · {lpa(d.annual)} annual · Required: {d.skills.map(skillName).join(', ') || 'None listed'}</p></div><StatusBadge tone="success">Eligible</StatusBadge></div>
          <p className="mt-2 text-[length:var(--text-support)] text-muted">Apply by {date(d.deadline, true)} IST · Review criteria before applying</p>
        </div>) : <p>No unsubmitted open drives currently match your preferred role. Review other opportunities or your skill coverage.</p>}
        <div className="mt-3"><StudentLink path="drives">Explore all placement drives</StudentLink></div>
      </Card>
      <Card title="Your next steps" className="span-4"><ul className="space-y-3">
        {completion < requiredProfile.length && <li><StudentLink path="profile">Complete profile</StudentLink> · {completion}/{requiredProfile.length} required fields</li>}
        <li><StudentLink path="resume">Review resume</StudentLink> · {state.resume ? 'PDF selected locally' : 'No PDF selected'}</li>
        {missing.length > 0 && <li><StudentLink path="skill-gap">Review missing skills</StudentLink> · {missing.length} listed for {profile.preferredRole}</li>}
        {interviews.length > 0 && <li><StudentLink path="interviews">Prepare for interview</StudentLink> · {date(interviews[0].at, true)} IST</li>}
        {pendingOffers.length > 0 && <li><StudentLink path="offers">Review pending offers</StudentLink> · {pendingOffers.length} awaiting a demo decision</li>}
      </ul></Card>
      {[
        ['Eligible drives', available.length, 'Open, academically eligible and policy permitted'],
        ['Active applications', applications.filter(a => a.status === 'Active').length, 'Currently in recruitment'],
        ['Upcoming interviews', interviews.length, 'Scheduled after the demo clock'],
        ['Offers received', offers.length, 'Includes decided offers'],
      ].map(([label, value, note]) => <MetricCard key={label} className="span-3" {...{ label, value, note }} />)}
      <Card title="Recruitment progress" className="span-6"><p className="mb-3 text-muted">Application states are not a linear success score.</p>
        <dl>{Object.entries(distribution).map(([status, entries]) => <div key={status} className="flex justify-between border-b border-line py-2"><dt>{status}</dt><dd className="tabular-nums">{entries.length}</dd></div>)}</dl>
        <StudentLink path="applications">View application timelines</StudentLink></Card>
      <Card title="Upcoming recruitment activity" className="span-6"><ul className="space-y-3">
        {interviews.slice(0, 2).map(i => <li key={i.id}><StudentLink path="interviews">{date(i.at, true)} IST · Interview</StudentLink><p className="text-muted">{i.mode} · {i.venue}</p></li>)}
        {pendingOffers.slice(0, 1).map(o => <li key={o.id}><StudentLink path="offers">{date(o.deadline, true)} IST · Offer response deadline</StudentLink></li>)}
        {open.slice(0, 2).map(d => <li key={d.id}><StudentLink path={`drives/${d.id}`}>{companyFor(d).name} deadline</StudentLink><p className="text-muted">{date(d.deadline, true)} IST</p></li>)}
        {!interviews.length && !open.length && !pendingOffers.length && <li>No upcoming interviews, offers or open drive deadlines.</li>}
      </ul></Card>
      <Card title="Career development" className="span-6"><ProgressBar label={`${completion} of ${requiredProfile.length} profile fields`} value={Math.round(completion / requiredProfile.length * 100)} />
        <div className="mt-4"><ProgressBar label={`${matched.matched.length}/${matched.required.length} · ${profile.preferredRole} required skills`} value={matched.percent ?? 0} /></div>
        <p className="mt-3 text-muted">{missing.length ? `Missing listed skills: ${missing.join(', ')}.` : 'No missing listed skills for this role.'} Skill coverage is not a hiring forecast.</p>
        <StudentLink path="skill-gap">Inspect skill matches and priorities</StudentLink></Card>
      <Card title="Recent application updates" className="span-6"><ol className="space-y-3">{activity.slice(0, 3).map((h, i) =>
        <li key={`${h.id}-${i}`} className="border-l-2 border-line pl-3"><p className="text-[length:var(--text-support)] text-secondary">{date(h.at, true)} IST</p>
          <StudentLink path={`applications/${h.id}`}>{h.company}: {h.label}</StudentLink></li>)}
        {!activity.length && <li>No application updates yet.</li>}</ol></Card>
    </BentoGrid>
    <div className="flex flex-wrap gap-4"><StudentLink path="eligibility-simulator">Explore academic eligibility</StudentLink><StudentLink path="policy-simulator">Compare sample offer policies</StudentLink><StudentLink path="placement-trends">Read synthetic placement trends</StudentLink></div>
  </Page>
}
