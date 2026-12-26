import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Activity, ArrowUpRight, Bell, LogOut, Palette, Settings } from 'lucide-react'
import WorkspaceFrame from './WorkspaceFrame'
import SidebarNavItem from './SidebarNavItem'
import Dialog from '../ui/Dialog'
import { Button, IconButton } from '../ui/Button'
import { Avatar } from '../ui/Display'
import DropdownMenu from '../ui/DropdownMenu'
import { Select } from '../ui/Forms'
import { navigation } from '../../config/navigation'
import { useToast } from '../../hooks/useToast'

export default function AppShell() {
  const [role, setRole] = useState('student')
  const [notice, setNotice] = useState('')
  const notify = useToast()
  const showcase = useLocation().pathname === '/design-system'
  return <><WorkspaceFrame title={showcase ? 'Design system' : 'Student overview'} subtitle="Design review workspace" home="/preview/student" footer="Phase 2A / Design foundation"
    navigation={(compact, close, mobile) => <>
      {!compact && <div><p className="eyebrow mb-2 px-2">Navigation preview</p><Select aria-label="Development role preview" value={role} onChange={e => setRole(e.target.value)}>
        <option value="student">Student</option><option value="officer">Placement officer</option><option value="recruiter">Recruiter</option></Select></div>}
      <nav aria-label={mobile ? 'Mobile workspace' : 'Workspace'} className="space-y-1">{navigation[role].map(([label, icon, to]) =>
        <SidebarNavItem key={label} {...{ label, icon, to, collapsed: compact }} onClick={() => { close(); if (!to) setNotice(label) }} />)}</nav>
      <div className="border-t border-line pt-5">{!compact && <p className="eyebrow mb-2 px-3">Development</p>}
        <SidebarNavItem label="Design system" icon={Palette} to="/design-system" collapsed={compact} onClick={close} />
        <SidebarNavItem label="System status" icon={Activity} to="/status" collapsed={compact} onClick={close} /></div>
    </>} sidebarActions={(compact, close) => <>{[['Settings', Settings], ['Sign out', LogOut]].map(([label, icon]) =>
      <SidebarNavItem key={label} label={label} icon={icon} collapsed={compact} onClick={() => { close(); setNotice(label) }} />)}</>}
    headerActions={<><IconButton label="Notifications preview" onClick={() => setNotice('Notifications')}><Bell size={20} /></IconButton>
      <div className="h-6 border-l border-line" /><DropdownMenu label="Profile menu" items={[
        { label: 'View sample profile', onSelect: () => setNotice('Sample profile') },
        { label: 'About this preview', onSelect: () => notify('Phase 2A · All people, companies and metrics are fictional.') },
      ]}><Avatar name="Aanya Shah" size="sm" /><span className="hidden text-sm sm:inline">Aanya S.</span></DropdownMenu></>}
    banner={<><span>Development preview · Synthetic data · No account access</span><Link className="flex items-center gap-1 text-brand-text" to={showcase ? '/preview/student' : '/design-system'}>{showcase ? 'Student concept' : 'Explore design system'}<ArrowUpRight size={14} /></Link></>} />
    <Dialog open={!!notice} onClose={() => setNotice('')} title={`${notice} · interface preview`}>
      <p className="text-secondary">This is a design demonstration. {notice === 'Sign out' ? 'There is no signed-in session to end.' : 'This workflow will be implemented in a later approved phase.'} No account or placement records are changed.</p>
      <Button className="mt-6" onClick={() => setNotice('')}>Got it</Button></Dialog></>
}
