import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card, ProgressBar, StatusBadge } from '../../components/ui/Display'
import { FormField, Input } from '../../components/ui/Forms'
import { DataTable } from '../../components/ui/DataTable'
import { useStudent } from '../../features/student/context'
import { catalog, companyFor, drives, lpa, policies, roles } from '../../features/student/data'
import { accessibleDrives, accepted, academicChecks, coverage, offerDrive, openDrive, policyCheck, skillName } from '../../features/student/rules'
import { Choice, Criteria, Page, StudentLink } from '../../features/student/UI'
import PolicyImpact from '../../features/student/PolicyImpact'

export function EligibilityPage() {
  const { state } = useStudent()
  const academics = state.academics
  const [cgpa, setCgpa] = useState(String(academics.cgpa))
  const [backlogs, setBacklogs] = useState(String(academics.active))
  const [id, setId] = useState(drives[0].id)
  const validCgpa = cgpa !== '' && Number(cgpa) >= 0 && Number(cgpa) <= 10
  const validBacklogs = backlogs !== '' && Number.isInteger(Number(backlogs)) && Number(backlogs) >= 0
  const valid = validCgpa && validBacklogs
  const record = { ...academics, cgpa:Number(cgpa), active:Number(backlogs) }
  const current = accessibleDrives(state)
  const simulated = valid ? accessibleDrives(state, record) : []
  const unlocked = simulated.filter(d => !current.includes(d))
  const open = (state.drives || drives).filter(openDrive)
  const drive = open.find(d => d.id === id)
  return <Page title="Eligibility simulator" intro="Explore a hypothetical academic revision against open drives. Your verified record and current offer policy remain unchanged.">
    <div className="grid items-start gap-5 lg:grid-cols-2"><Card title="Current verified academics" description="Institution-controlled values are read-only.">
      <dl className="grid grid-cols-2 gap-4"><div><dt className="text-secondary">CGPA</dt><dd className="text-xl font-semibold">{academics.cgpa} / 10</dd></div>
        <div><dt className="text-secondary">Active backlogs</dt><dd className="text-xl font-semibold">{academics.active}</dd></div></dl>
      <p className="mt-3 text-muted">Only the two fields on the right can be changed in this hypothetical scenario.</p></Card>
    <Card title="Academic scenario" description="Hypothetical only · Does not update verified records.">
      <div className="my-4 grid gap-4 sm:grid-cols-2"><FormField label="Hypothetical CGPA" error={!validCgpa && 'Enter a number from 0 to 10.'}>{props => <Input {...props} type="number" min="0" max="10" step=".01" value={cgpa} onChange={e => setCgpa(e.target.value)} />}</FormField>
        <FormField label="Hypothetical active backlogs" error={!validBacklogs && 'Enter a nonnegative whole number.'}>{props => <Input {...props} type="number" min="0" step="1" value={backlogs} onChange={e => setBacklogs(e.target.value)} />}</FormField></div>
      <Button variant="outline" onClick={() => { setCgpa(String(academics.cgpa)); setBacklogs(String(academics.active)); setId(open[0]?.id || '') }}>Reset simulation</Button></Card></div>
    {valid && <><Card title="Eligibility comparison"><p role="status" className="font-medium">Current eligible: {current.length} · Simulated eligible: {simulated.length}</p>
      <h3 className="mt-4">Newly eligible drives</h3>{unlocked.length ? unlocked.map(d => <p key={d.id}><StudentLink path={`drives/${d.id}`}>{companyFor(d).name} · {d.title}</StudentLink></p>) : <p>No additional drives unlocked.</p>}
       <h3 className="mt-4">Restricted in this scenario</h3><div className="space-y-2">{open.filter(d => !simulated.includes(d)).map(d => {
        const reasons = academicChecks(record,d.criteria).filter(r => !r.pass).map(r => `${r.label}: ${r.reason}`)
         const policy = policyCheck(state.policy,accepted(state),d)
        if (!policy.pass) reasons.push(policy.reason)
         return <p key={d.id} className="border-l-2 border-line pl-3"><strong>{companyFor(d).name}</strong>: {reasons.join('; ')}</p>
       })}{open.length === simulated.length && <p>No remaining restrictions.</p>}</div></Card>
       <Card title="Inspect individual criteria"><Choice label="Scenario drive" value={id} onChange={setId} options={open.map(d => [d.id,`${companyFor(d).name} · ${d.title}`])} />
         {drive ? <div className="mt-4"><Criteria record={record} drive={drive} /></div> : <p>No open drives to inspect.</p>}</Card></>}</Page>
}
export function SkillGapPage() {
  const { state } = useStudent()
  const [target, setTarget] = useState(`role:${state.profile.preferredRole}`)
  const drive = (state.drives || drives).find(d => d.id === target)
  const result = coverage(drive?.skills || roles[target.slice(5)] || [], state.skills)
  const related = drives.filter(d => openDrive(d) && d.role === (drive?.role || target.slice(5)))
  const frequency = id => drives.filter(d => openDrive(d) && d.skills.includes(id)).length
  const rows = [...new Set(catalog.filter(s => result.required.includes(s.id)).map(s => s.category))].map(category => {
    const group = coverage(result.required.filter(id => catalog.find(s => s.id === id)?.category === category),state.skills)
    return { id:category, category, required:group.required.length, matched:group.matched.length, percent:`${group.percent}%` }
  })
  return <Page title="Skill-gap analysis" intro="Coverage compares unique required skills with your self-reported skill set. It does not predict hiring success.">
    <Choice label="Drive or job role" value={target} onChange={setTarget} options={[...Object.keys(roles).map(r => [`role:${r}`,`Role · ${r}`]), ...drives.map(d => [d.id,`${companyFor(d).name} · ${d.title}`])]} />
      <Card title="Skill coverage" description="Self-reported skills compared with unique listed requirements."><p role="status" className="mb-4 text-2xl font-semibold">{result.percent == null ? 'Not available — no required skills' : `${result.percent}% · ${result.matched.length} / ${result.required.length} matched`}</p>
       {result.percent !== null && <ProgressBar label="Required skills matched" value={result.percent} />}
       <div className="mt-4 grid gap-3 sm:grid-cols-2"><div><h3>Matching skills</h3><p>{result.matched.map(skillName).join(', ') || 'None'}</p></div>
       <div><h3>Missing required skills</h3><p>{result.missing.map(skillName).join(', ') || 'None'}</p></div></div>
       <p className="mt-3 text-muted">Required: {result.required.map(skillName).join(', ') || 'None specified'}. No preferred skills are specified for this comparison.</p><StudentLink path="skills">Manage self-reported skills</StudentLink></Card>
    {rows.length > 0 && <Card title="Coverage by category"><DataTable caption="Category coverage" rows={rows} columns={['category','required','matched','percent'].map(key => ({key,label:key}))} /></Card>}
    <Card title="Learning priorities"><p className="mb-3 text-muted">Missing skills ordered by the number of open drives requesting each.</p><ol className="list-decimal pl-5">{[...result.missing].sort((a,b) => frequency(b)-frequency(a)).map(id => <li key={id}>{skillName(id)} · {frequency(id)} open drives</li>)}</ol>{!result.missing.length && <p>No missing listed requirements.</p>}</Card>
    <Card title="Related opportunities">{related.map(d => <p key={d.id}><StudentLink path={`drives/${d.id}`}>{companyFor(d).name} · {d.title}</StudentLink></p>)}{!related.length && 'No open drives for this role.'}</Card></Page>
}
export function PolicyPage() {
  const { state } = useStudent()
  const candidates = state.offers.filter(o => o.status === 'Pending')
  const [policy, setPolicy] = useState('single')
  const [id, setId] = useState(candidates[0]?.id || '')
  const offer = candidates.find(o => o.id === id)
  return <Page title="Offer policy simulator" intro={`Active fictional campus policy: ${policies[state.policy]}. Exploring a preset does not change offers, applications or campus policy.`}>
    <div className="grid items-start gap-5 lg:grid-cols-2"><Card title="Existing offers" description="Current demo responses are the unchanged comparison baseline."><ul className="space-y-3">{state.offers.map(o => <li key={o.id} className="flex flex-wrap justify-between gap-2 border-b border-line pb-2"><span>{companyFor(offerDrive(state,o)).name} · {lpa(o.fixed+o.variable)}</span><StatusBadge>{o.status}</StatusBadge></li>)}</ul></Card>
    <Card title="Hypothetical acceptance" description="Fictional policy preset · No offer decision is recorded."><div className="grid gap-4 sm:grid-cols-2"><Choice label="Sample policy" value={policy} options={Object.entries(policies)} onChange={setPolicy} />
      {candidates.length > 0 && <Choice label="Hypothetical offer" value={id} options={candidates.map(o => [o.id,companyFor(offerDrive(state,o)).name])} onChange={setId} />}</div>
      <p className="my-4">Comparison basis: annual fixed plus variable INR, measured against the highest accepted amount. Academic requirements still apply.</p>
       <Button variant="outline" onClick={() => { setPolicy('single'); setId(candidates[0]?.id || '') }}>Reset scenario</Button></Card></div>
    <Card title="Before and after">{offer ? <PolicyImpact policy={policy} offer={offer} /> : <p>No pending offers remain to simulate. Reset the demo in Settings to explore the seed offers.</p>}</Card></Page>
}
