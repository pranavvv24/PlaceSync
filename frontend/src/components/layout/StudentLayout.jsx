import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LayoutDashboard, BriefcaseBusiness, Files, CalendarDays, Gift, UserRound, Code, FileText, SlidersHorizontal, ListChecks, Scale, ChartColumn, Settings } from 'lucide-react'
import WorkspaceFrame from './WorkspaceFrame'
import SidebarNavItem from './SidebarNavItem'
import DropdownMenu from '../ui/DropdownMenu'
import { Avatar } from '../ui/Display'
import { useStudent } from '../../features/student/context'
import { companyFor, driveById } from '../../features/student/data'
import '../../styles/student.css'

const groups = [
  ['Overview', [['Dashboard', 'dashboard', LayoutDashboard]]],
  ['Placements', [['Placement drives', 'drives', BriefcaseBusiness], ['My applications', 'applications', Files], ['Interviews', 'interviews', CalendarDays], ['Job offers', 'offers', Gift]]],
  ['Career development', [['My profile', 'profile', UserRound], ['Skills', 'skills', Code], ['Resume', 'resume', FileText]]],
  ['Decision support', [['Eligibility simulator', 'eligibility-simulator', SlidersHorizontal], ['Skill-gap analysis', 'skill-gap', ListChecks], ['Offer policy simulator', 'policy-simulator', Scale], ['Placement trends', 'placement-trends', ChartColumn]]],
  ['Account', [['Notifications', 'notifications', Bell], ['Settings', 'settings', Settings]]],
]
export default function StudentLayout() {
  const { state } = useStudent()
  const navigate = useNavigate()
  const [, , section, id] = useLocation().pathname.split('/')
  const label = groups.flatMap(([, links]) => links).find(([, slug]) => section === slug)?.[0] || 'Page not found'
  const item = section === 'drives' ? state.drives?.find(d => d.id === id) || driveById(id)
    : section === 'applications' ? state.drives?.find(d => d.id === state.applications.find(a => a.id === id)?.driveId) || driveById(state.applications.find(a => a.id === id)?.driveId) : null
  const detail = item ? `${companyFor(item).name} · ${item.title}` : 'Details'
  const unread = state.notifications.filter(n => !n.read).length
  return <WorkspaceFrame home="/student/dashboard" title={id ? `${label} / ${detail}` : label} subtitle="Student workspace" footer="Student demonstration · Local only"
    navigation={(compact, close) => <nav aria-label="Student navigation" className="space-y-4">{groups.map(([group, links]) => <div key={group}>
      {!compact && <p className="eyebrow mb-2 px-3">{group}</p>}{links.map(([text, slug, icon]) => <SidebarNavItem key={slug} label={text} to={`/student/${slug}`} icon={icon} collapsed={compact} end={false} onClick={close} />)}</div>)}</nav>}
    headerActions={<><Link className="btn btn-ghost" aria-label={`Notifications: ${unread} unread`} to="/student/notifications"><Bell size={18} />{unread}</Link>
      <DropdownMenu label="Student account menu" items={[
        { label: 'My profile', onSelect: () => navigate('/student/profile') }, { label: 'Settings', onSelect: () => navigate('/student/settings') },
        { label: 'Officer demo', onSelect: () => navigate('/officer/dashboard') },
        { label: 'Recruiter demo', onSelect: () => navigate('/recruiter/dashboard') },
        { label: 'Exit demo', onSelect: () => navigate('/status') },
      ]}><Avatar name={state.profile.name} size="sm" /></DropdownMenu></>}
     banner={<><span>Student portal demo · Synthetic data · Changes last in this workspace</span><span>14 February 2027 · 09:00 IST</span>
       {id && <nav aria-label="Breadcrumb" className="w-full"><Link className="text-link" to={`/student/${section}`}>{label}</Link><span aria-hidden="true"> / </span><span aria-current="page">{detail}</span></nav>}</>} />
}
