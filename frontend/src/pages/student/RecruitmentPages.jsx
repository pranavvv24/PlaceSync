import { useState } from 'react'
import { Card, StatusBadge } from '../../components/ui/Display'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { Checkbox } from '../../components/ui/Forms'
import { useStudent } from '../../features/student/context'
import { companyFor, date, driveById, lpa, now, policies, zone } from '../../features/student/data'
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
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2"><Choice label="Interview view" value={view} onChange={setView} options={['Agenda','Calendar']} />
      <Choice label="Interview status" value={status} onChange={setStatus} options={['All','Scheduled','Completed','Cancelled']} /></div>
    {view === 'Calendar' && <Card title={monthLabel} description="Choose a day to filter the readable agenda below."><label className="mb-4 block max-w-xs">Calendar month
      <input type="month" className="field mt-1" value={month} onChange={e => { if (e.target.value) { setMonth(e.target.value); setDay('') } }} /></label><div className="grid grid-cols-7 gap-1">
      {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <span className="text-center text-xs text-secondary" key={d}>{d}</span>)}
      {Array.from({length:(monthStart.getUTCDay()+6)%7},(_,i) => <span key={`blank-${i}`} aria-hidden="true" />)}
      {Array.from({ length: daysInMonth }, (_, i) => {
        const key = `${month}-${String(i+1).padStart(2,'0')}`
        const count = interviews.filter(iv => dayKey(iv.at) === key).length
        return <button key={key} type="button" aria-label={`${i+1} ${monthLabel}, ${count} ${count === 1 ? 'interview' : 'interviews'}`} aria-pressed={day === key} onClick={() => setDay(key)}
          className={`min-h-11 rounded-md border border-line ${day === key ? 'bg-primary text-white' : count ? 'bg-brand-soft text-brand-text' : ''}`}>{i+1}{count > 0 && <span aria-hidden="true"> •</span>}</button>
      })}</div><Button variant="ghost" onClick={() => setDay('')}>Show whole month</Button></Card>}
     <Card title={day && view === 'Calendar' ? `Agenda · ${day}` : 'Interview agenda'} description={`${visible.length} ${visible.length === 1 ? 'appointment' : 'appointments'} for this selection`}>{visible.length ? <ul className="divide-y divide-line">{visible.map(i => {
      const app = state.applications.find(a => a.id === i.applicationId)
       const drive = state.drives?.find(d=>d.id===app.driveId) || driveById(app.driveId)
       return <li key={i.id} className="space-y-2 py-4"><div className="flex flex-wrap justify-between gap-2"><h3>{drive.rounds[i.round]} · {companyFor(drive).name}</h3><StatusBadge tone={i.status === 'Scheduled' ? 'info' : 'neutral'}>{i.status === 'Scheduled' ? 'Upcoming' : i.status}</StatusBadge></div>
         <p className="font-medium">{date(i.at, true)} IST</p><p className="text-muted">{i.mode} · {i.venue}</p><p>Preparation: {i.notes}</p><StudentLink path={`applications/${app.id}`}>{drive.title} timeline</StudentLink></li>
    })}</ul> : <p>No interviews for this selection.</p>}</Card></Page>
}
export function OffersPage() {
  const { state } = useStudent()
  const [compare, setCompare] = useState([])
  const rows = state.offers.filter(o => compare.includes(o.id)).map(o => ({ ...o, company: companyFor(offerDrive(state, o)).name, location: offerDrive(state,o).location }))
  return <Page title="Job offers" intro="Compare fictional offers. Decisions here are demonstrations and do not create an employment commitment.">
     <div className="grid items-start gap-5 lg:grid-cols-2">{state.offers.map(o => {
      const drive = offerDrive(state,o)
      const block = offerBlock(state,o,'Accepted')
       return <Card key={o.id} title={companyFor(drive).name} action={<StatusBadge tone={o.status === 'Pending' ? 'warning' : 'neutral'}>{o.status}</StatusBadge>}><h3>{drive.title} · {drive.location}</h3>
         <p className="mt-3 text-xl font-semibold">{lpa(o.fixed + o.variable)} annual</p><p className="text-muted">{lpa(o.fixed)} fixed + {lpa(o.variable)} variable</p>
         <dl className="my-4 grid gap-3 sm:grid-cols-2"><div><dt className="text-secondary">Respond by</dt><dd>{date(o.deadline,true)} IST</dd></div><div><dt className="text-secondary">Joining date</dt><dd>{date(o.joins)}</dd></div></dl>
        <Checkbox label={`Compare ${companyFor(drive).name}`} checked={compare.includes(o.id)} onChange={e => setCompare(e.target.checked ? [...compare,o.id] : compare.filter(id => id !== o.id))} />
         <div className="mt-3 flex flex-wrap items-center gap-3"><Confirm label="Accept offer in demo" disabled={!!block} action={{ type:'decide', id:o.id, value:'Accepted' }} feedback="Demo offer accepted. No employment commitment.">
           <p>Sample campus policy: {policies[state.policy]}. Review the effect before accepting.</p><PolicyImpact policy={state.policy} offer={o} /></Confirm>
          <Confirm label="Decline offer in demo" disabled={!!offerBlock(state,o,'Declined')} action={{ type:'decide', id:o.id, value:'Declined' }} feedback="Offer declined in the demo.">Decline the fictional offer from {companyFor(drive).name}?</Confirm>
          <StudentLink path={`applications/${o.applicationId}`}>Recruitment outcome</StudentLink></div>{block && <p className="mt-2 text-muted">{block}</p>}</Card>
     })}</div>
    <Card title="Offer comparison">{rows.length ? <DataTable caption="Selected offers" rows={rows} columns={[
      { key:'company',label:'Company' }, { key:'role',label:'Role',render:o => offerDrive(state,o).title }, { key:'location',label:'Location' },
      ...['fixed','variable'].map(key => ({key,label:`${key} (annual)`,render:o => lpa(o[key])})), {key:'deadline',label:'Respond by',render:o => date(o.deadline)},
      {key:'joins',label:'Joining',render:o => date(o.joins)}, {key:'status',label:'Status'},
    ]} /> : <p>Select offers above to compare their terms.</p>}</Card></Page>
}
