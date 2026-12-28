import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card, StatusBadge } from '../../components/ui/Display'
import { Switch } from '../../components/ui/Forms'
import ThemeSwitcher from '../../components/shared/ThemeSwitcher'
import PasswordPair from '../../features/auth/PasswordPair'
import PreviewForm from '../../features/auth/PreviewForm'
import usePreviewForm from '../../features/auth/usePreviewForm'
import { emptyPasswordPair } from '../../features/auth/validation'
import { useStudent } from '../../features/student/context'
import { categories, date } from '../../features/student/data'
import { Choice, Confirm, Page } from '../../features/student/UI'

export function NotificationsPage() {
  const {state,dispatch} = useStudent()
  const [category,setCategory] = useState('All')
  const [filter,setFilter] = useState('All')
  const rows = state.notifications.filter(n => (category === 'All' || category === n.category) && (filter === 'All' || n.read === (filter === 'Read')))
  return <Page title="Notifications" intro="Updates for your fictional placement workspace. Read status is shared with the header.">
    <p role="status" className="font-medium">{rows.length} shown · {state.notifications.filter(n => !n.read).length} unread</p>
    <div className="grid max-w-4xl items-end gap-3 sm:grid-cols-3"><Choice label="Notification category" options={['All',...categories]} value={category} onChange={setCategory} />
      <Choice label="Read status" options={['All','Read','Unread']} value={filter} onChange={setFilter} /><Button variant="outline" onClick={() => dispatch({type:'read'})}>Mark all as read</Button></div>
    <Card><ul className="divide-y divide-line">{rows.map(n => <li key={n.id} className={`space-y-2 border-l-2 py-4 pl-3 ${n.read ? 'border-line' : 'border-brand-text'}`}><p className="eyebrow">{n.category} · {date(n.at, true)} IST</p><h3>{n.title}</h3>{n.content && <p className="whitespace-pre-wrap">{n.content}</p>}
      <div className="flex flex-wrap items-center gap-3"><StatusBadge tone={n.read ? 'neutral' : 'info'}>{n.read ? 'Read' : 'Unread'}</StatusBadge>
        <Link className="text-link" to={`/student/${n.path}`} onClick={() => dispatch({type:'read',id:n.id})}>Open related record</Link>
        {!n.read && <Button variant="ghost" onClick={() => dispatch({type:'read',id:n.id})}>Mark as read</Button>}</div></li>)}</ul>{!rows.length && <p>No notifications match these filters.</p>}</Card></Page>
}
export function SettingsPage() {
  const {state,dispatch} = useStudent()
  const form = usePreviewForm(emptyPasswordPair,'Preview checked. No password was changed.')
  return <Page title="Settings" intro="Appearance persists in this browser. Other student preferences are local demonstrations.">
    <div className="grid items-start gap-5 lg:grid-cols-2"><Card title="Appearance" description="This browser remembers only the selected theme."><ThemeSwitcher /></Card>
    <Card title="Notification preferences"><p className="mb-3">Controls whether new local events add notices in these categories. No email or push messages are sent.</p>
      {categories.map(id => <Switch key={id} label={`${id} notices`} checked={state.preferences[id]} onChange={value => dispatch({type:'preference',id,value})} />)}</Card></div>
    <div className="grid items-start gap-5 lg:grid-cols-2"><Card title="Account and privacy"><p>{state.profile.name} · {state.profile.email}</p><p className="mt-2 text-muted">There is no active session. Session management requires future authentication. Profile and PDF data stay in memory.</p></Card>
    <Card title="Password change preview"><p className="mb-4">Use a fictional password only.</p><PreviewForm form={form} action="Check password draft"><PasswordPair form={form} /></PreviewForm></Card></div>
    <Card title="Development tools"><Confirm label="Reset student demo" action={{type:'reset'}} feedback="Student workspace restored to its fictional starting state.">Discard local records, resume and preference changes? Your appearance preference is kept.</Confirm></Card></Page>
}
