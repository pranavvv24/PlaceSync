import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Activity, Bell, BriefcaseBusiness, Building2, CalendarDays, ChartColumn, ClipboardCheck, FileBarChart, Files, Gift, LayoutDashboard, ListChecks, Settings, Users } from 'lucide-react'
import WorkspaceFrame from './WorkspaceFrame'
import SidebarNavItem from './SidebarNavItem'
import DropdownMenu from '../ui/DropdownMenu'
import { Avatar } from '../ui/Display'
import { useRecruiter } from '../../features/recruiter/context'

const groups = [
  ['Overview', [['Dashboard','dashboard',LayoutDashboard]]],
  ['Organization', [['Company profile','company',Building2],['Institutions','institutions',Building2]]],
  ['Recruitment management', [['Placement drives','drives',BriefcaseBusiness],['Applicants','applicants',Users],['Shortlists','shortlists',ListChecks],['Recruitment pipeline','pipeline',Activity],['Assessments','assessments',ClipboardCheck],['Interviews','interviews',CalendarDays],['Candidate evaluations','evaluations',Files],['Offers','offers',Gift]]],
  ['Intelligence', [['Analytics','analytics',ChartColumn],['Reports','reports',FileBarChart]]],
  ['Account', [['Notifications','notifications',Bell],['Settings','settings',Settings]]],
]
export default function RecruiterLayout() {
  const { recruiter } = useRecruiter()
  const location = useLocation()
  const navigate = useNavigate()
  const section = location.pathname.split('/')[2] || 'dashboard'
  const label = groups.flatMap(([,links]) => links).find(([,slug]) => section === slug)?.[0] || 'Recruiter portal'
  return <WorkspaceFrame home="/recruiter/dashboard" title={label} subtitle="Recruiter workspace" footer="Phase 2E / Recruiter demonstration"
    navigation={(compact, close) => <nav aria-label="Recruiter navigation" className="space-y-4">{groups.map(([group,links]) => <div key={group}>{!compact && <p className="eyebrow mb-2 px-3">{group}</p>}{links.map(([text,slug,icon]) => <SidebarNavItem key={slug} label={text} to={`/recruiter/${slug}`} icon={icon} collapsed={compact} end={slug === 'dashboard'} onClick={close}/>)}</div>)}</nav>}
    headerActions={<><Link className="btn btn-ghost" aria-label={`Recruiter notifications: ${recruiter.notifications.filter(n=>!n.read).length} unread`} to="/recruiter/notifications"><Bell size={18}/>{recruiter.notifications.filter(n=>!n.read).length}</Link><DropdownMenu label="Recruiter account menu" items={[{label:'Recruiter settings',onSelect:()=>navigate('/recruiter/settings')},{label:'Officer demo',onSelect:()=>navigate('/officer/dashboard')},{label:'Student demo',onSelect:()=>navigate('/student/dashboard')},{label:'Exit demo',onSelect:()=>navigate('/status')}]}><Avatar name={recruiter.name} size="sm"/></DropdownMenu></>}
    banner={<><span>Recruiter portal demo · Synthetic recruitment records · Changes last in this workspace</span><span>Lumen Quay · Lantern Vale Institute · 14 February 2027</span>{section !== 'dashboard' && <nav aria-label="Breadcrumb" className="w-full"><Link className="text-link" to="/recruiter/dashboard">Dashboard</Link> / {label}</nav>}</>}
  />
}
