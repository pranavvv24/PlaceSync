import { DataTable } from '../../components/ui/DataTable'
import { accepted, eligible, openDrive, policyCheck } from './rules'
import { companyFor, drives } from './data'
import { useStudent } from './context'

export default function PolicyImpact({ policy, offer }) {
  const { state } = useStudent()
  const before = accepted(state)
  const after = offer.status === 'Accepted' ? before : [...before, offer.fixed + offer.variable]
  const rows = (state.drives || drives).filter(openDrive).map(item => {
    const current = policyCheck(policy, before, item)
    const scenario = policyCheck(policy, after, item)
    const academic = eligible(item, state.academics)
    return { id: item.id, title: `${companyFor(item).name} · ${item.title}`, before: academic && current.pass ? 'Eligible' : 'Restricted',
      after: academic && scenario.pass ? 'Eligible' : 'Restricted', reason: `${academic ? '' : 'Academic restrictions also apply. '}${scenario.reason}` }
  })
  const changed = rows.filter(row => row.before !== row.after)
  return <><p role="status" className="my-3">Eligibility changes for {changed.length} of {rows.length} open drives. Existing applications remain on record.</p>
    {changed.length > 0 && <ul className="mb-3 list-disc pl-5">{changed.map(row => <li key={row.id}>{row.title}: {row.before} → {row.after}</li>)}</ul>}
    <details><summary className="py-2 font-medium">Inspect all before-and-after checks</summary>
      <dl className="space-y-3 sm:hidden">{rows.map(row => <div key={row.id} className="border-t border-line pt-2"><dt className="font-medium">{row.title}</dt>
        <dd>{row.before} → {row.after}</dd><dd className="text-muted">{row.reason}</dd></div>)}</dl>
      <div className="hidden sm:block"><DataTable caption="Offer impact on open drives" rows={rows} columns={['title','before','after','reason'].map((key,i) => ({ key, label: ['Drive','Before','After','Explanation'][i] }))} /></div></details></>
}
