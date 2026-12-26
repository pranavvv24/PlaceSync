import { useState } from 'react'
import { drives } from './demoData'
import { SearchInput } from '../../components/ui/Forms'
import { DataTable, Pagination } from '../../components/ui/DataTable'
import { EmptyState } from '../../components/ui/Display'
import { EligibilityStatus } from '../../components/shared/Recruitment'
import { Button } from '../../components/ui/Button'

export default function TableExample() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const matches = drives.filter(drive => `${drive.company} ${drive.role}`.toLowerCase().includes(search.toLowerCase().trim()))
  return <div>
    <div className="mb-4 max-w-sm"><SearchInput label="Search example opportunities" placeholder="Search company or role" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} /></div>
    {matches.length ? <>
      <DataTable caption="Synthetic placement opportunities" rows={matches.slice((page - 1) * 3, page * 3)} columns={[
        { key: 'company', label: 'Company / role', render: drive => <div className="min-w-48"><p className="font-medium">{drive.company}</p><p className="mt-1 text-xs text-secondary">{drive.role}</p></div> },
        { key: 'package', label: 'Package' }, { key: 'deadline', label: 'Closes' },
        { key: 'eligible', label: 'Eligibility', render: drive => <EligibilityStatus eligible={drive.eligible} /> },
      ]} />
      <Pagination page={page} totalPages={Math.ceil(matches.length / 3)} onChange={setPage} />
    </> : <EmptyState action={<Button variant="outline" onClick={() => setSearch('')}>Clear filters</Button>} />}
  </div>
}
