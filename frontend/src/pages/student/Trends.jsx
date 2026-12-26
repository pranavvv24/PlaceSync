import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { cohorts, lpa } from '../../features/student/data'
import { skillName } from '../../features/student/rules'
import { summarizeCohorts } from '../../features/student/trends'
import { Choice, Page } from '../../features/student/UI'

export default function Trends() {
  const [year,setYear] = useState('All')
  const [department,setDepartment] = useState('All')
  const rows = cohorts.filter(r => (year === 'All' || String(r.year) === year) && (department === 'All' || r.department === department))
  const years = [...new Set(rows.map(r => r.year))].map(y => ({id:y,year:y,...summarizeCohorts(rows.filter(r => r.year === y))}))
  const skillCounts = {}
  for (const campaign of rows.flatMap(r => r.campaigns)) for (const id of new Set(campaign.skills)) skillCounts[id] = (skillCounts[id] || 0) + 1
  return <Page title="Placement trends" intro="Synthetic historical cohorts. These figures illustrate how to read placement data; they are not actual institutional outcomes.">
    <div className="grid gap-4 sm:grid-cols-2"><Choice label="Cohort year" value={year} onChange={setYear} options={['All',...new Set(cohorts.map(r => String(r.year)))]} />
      <Choice label="Department" value={department} onChange={setDepartment} options={['All',...new Set(cohorts.map(r => r.department))]} /></div>
    <Card title="Placement rate by year"><p>Placed students divided by eligible students across the selected cohorts. Counts and percentages are listed below.</p>
      <div className="mt-4 h-56" aria-hidden="true"><ResponsiveContainer width="100%" height="100%" minWidth={0}><BarChart data={years}>
        <CartesianGrid stroke="var(--line)" /><XAxis dataKey="year" stroke="var(--muted)" /><YAxis domain={[0,100]} unit="%" stroke="var(--muted)" />
        <Tooltip contentStyle={{background:'var(--surface)',color:'var(--ink)'}} /><Legend /><Bar dataKey="rate" name="Placement rate (%)" fill="var(--chart-primary)" isAnimationActive={false} /></BarChart></ResponsiveContainer></div></Card>
    <Card title="Compensation and recruitment over time"><DataTable caption="Annual synthetic placement statistics" rows={years} columns={[
      {key:'year',label:'Year'},{key:'placed',label:'Placed / eligible',render:r => `${r.placed}/${r.eligible} (${r.rate ?? 'N/A'}%)`},
      {key:'average',label:'Mean annual sample compensation',render:r => r.average === null ? 'No package observations' : `${lpa(r.average)} (${r.packages} packages)`},
      {key:'campaigns',label:'Recruitment campaigns'},{key:'companies',label:'Distinct companies'},
    ]} /></Card>
    <Card title="Department outcomes"><ul>{rows.map(r => <li key={`${r.year}-${r.department}`}>{r.year} · {r.department}: {r.placed} of {r.eligible} placed</li>)}</ul></Card>
    <Card title="Commonly requested skills"><ul>{Object.entries(skillCounts).sort((a,b) => b[1]-a[1]).map(([id,n]) => <li key={id}>{skillName(id)} · {n} campaigns</li>)}</ul></Card></Page>
}
