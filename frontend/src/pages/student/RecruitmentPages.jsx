import { useState } from 'react'
import { Card, StatusBadge } from '../../components/ui/Display'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { Checkbox } from '../../components/ui/Forms'
import { useStudent } from '../../features/student/context'
import { campusPolicy, companyFor, date, driveById, lpa, now, policies, zone } from '../../features/student/data'
import { offerBlock, offerDrive } from '../../features/student/rules'
import { Choice, Confirm, Page, StudentLink } from '../../features/student/UI'
import PolicyImpact from '../../features/student/PolicyImpact'

export function InterviewsPage() {
  const { state } = useStudent()
  const [view, setView] = useState('Agenda')
  const [status, setStatus] = useState('All')
  const [day, setDay] = useState('')
  const [month, setMonth] = useState(now.slice(0,7))
  const [year, monthNumber] = month.split('-').map(Number)
  const monthStart = new Date(Date.UTC(year,monthNumber - 1,1))
  const monthLabel = new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:'UTC'}).format(monthStart)
  const daysInMonth = new Date(Date.UTC(year,monthNumber,0)).getUTCDate()
  const dayKey = timestamp => new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(timestamp))
  const interviews = state.interviews.filter(i => status === 'All' || i.status === status).sort((a,b) => a.at.localeCompare(b.at))
  const visible = interviews.filter(i => view === 'Agenda' || dayKey(i.at).startsWith(day || month))
  return <Page title="Interviews" intro="Your recruitment calendar and agenda share the same appointments. All dates and times are in India Standard Time.">
    <div className="grid gap-4 sm:grid-cols-2"><Choice label="Interview view" value={view} onChange={setView} options={['Agenda','Calendar']} />
      <Choice label="Interview status" value={status} onChange={setStatus} options={['All','Scheduled','Completed','Cancelled']} /></div>
    {view === 'Calendar' && <Card title={monthLabel}><label className="mb-4 block">Calendar month
      <input type="month" className="field mt-1" value={month} onChange={e => { if (e.target.value) { setMonth(e.target.value); setDay('') } }} /></label><div className="grid grid-cols-7 gap-1">
      {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <span className="text-center text-xs text-secondary" key={d}>{d}</span>)}
      {Array.from({length:(monthStart.getUTCDay()+6)%7},(_,i) => <span key={`blank-${i}`} aria-hidden="true" />)}
      {Array.from({ length: daysInMonth }, (_, i) => {
        const key = `${month}-${String(i+1).padStart(2,'0')}`
        const count = interviews.filter(iv => dayKey(iv.at) === key).length
        return <button key={key} type="button" aria-label={`${i+1} ${monthLabel}, ${count} ${count === 1 ? 'interview' : 'interviews'}`} aria-pressed={day === key} onClick={() => setDay(key)}
          className={`min-h-11 rounded-md border border-line ${day === key ? 'bg-primary text-white' : count ? 'bg-brand-soft text-brand-text' : ''}`}>{i+1}{count > 0 && <span aria-hidden="true"> •</span>}</button>
      })}</div><Button variant="ghost" onClick={() => setDay('')}>Show whole month</Button></Card>}
    <Card title={day && view === 'Calendar' ? `Agenda · ${day}` : 'Interview agenda'}>{visible.length ? <ul className="divide-y divide-line">{visible.map(i => {
      const app = state.applications.find(a => a.id === i.applicationId)
       const drive = state.drives?.find(d=>d.id===app.driveId) || driveById(app.driveId)
      return <li key={i.id} className="space-y-2 py-4"><StatusBadge>{i.status === 'Scheduled' ? 'Upcoming' : i.status}</StatusBadge><h3>{drive.rounds[i.round]} · {companyFor(drive).name}</h3>
        <p>{date(i.at, true)} IST · {i.mode} · {i.venue}</p><p>Preparation: {i.notes}</p><StudentLink path={`applications/${app.id}`}>{drive.title} timeline</StudentLink></li>
    })}</ul> : <p>No interviews for this selection.</p>}</Card></Page>
}
export function OffersPage() {
  const { state } = useStudent()
  const [compare, setCompare] = useState([])
  const rows = state.offers.filter(o => compare.includes(o.id)).map(o => ({ ...o, company: companyFor(offerDrive(state, o)).name, location: offerDrive(state,o).location }))
  return <Page title="Job offers" intro="Compare fictional offers. Decisions here are demonstrations and do not create an employment commitment.">
    {state.offers.map(o => {
      const drive = offerDrive(state,o)
      const block = offerBlock(state,o,'Accepted')
      return <Card key={o.id} title={companyFor(drive).name} action={<StatusBadge>{o.status}</StatusBadge>}><h3>{drive.title} · {drive.location}</h3>
        <p className="my-2">{lpa(o.fixed)} fixed + {lpa(o.variable)} variable = {lpa(o.fixed + o.variable)} annual</p><p>Respond by {date(o.deadline,true)} IST · Join {date(o.joins)}</p>
        <Checkbox label={`Compare ${companyFor(drive).name}`} checked={compare.includes(o.id)} onChange={e => setCompare(e.target.checked ? [...compare,o.id] : compare.filter(id => id !== o.id))} />
        <div className="flex flex-wrap items-center gap-3"><Confirm label="Accept offer in demo" disabled={!!block} action={{ type:'decide', id:o.id, value:'Accepted' }} feedback="Demo offer accepted. No employment commitment.">
          <p>Sample campus policy: {policies[campusPolicy]}. Review the effect before accepting.</p><PolicyImpact policy={campusPolicy} offer={o} /></Confirm>
          <Confirm label="Decline offer in demo" disabled={!!offerBlock(state,o,'Declined')} action={{ type:'decide', id:o.id, value:'Declined' }} feedback="Offer declined in the demo.">Decline the fictional offer from {companyFor(drive).name}?</Confirm>
          <StudentLink path={`applications/${o.applicationId}`}>Recruitment outcome</StudentLink></div>{block && <p className="mt-2 text-muted">{block}</p>}</Card>
    })}
    <Card title="Offer comparison">{rows.length ? <DataTable caption="Selected offers" rows={rows} columns={[
      { key:'company',label:'Company' }, { key:'role',label:'Role',render:o => offerDrive(state,o).title }, { key:'location',label:'Location' },
      ...['fixed','variable'].map(key => ({key,label:`${key} (annual)`,render:o => lpa(o[key])})), {key:'deadline',label:'Respond by',render:o => date(o.deadline)},
      {key:'joins',label:'Joining',render:o => date(o.joins)}, {key:'status',label:'Status'},
    ]} /> : <p>Select offers above to compare their terms.</p>}</Card></Page>
}
