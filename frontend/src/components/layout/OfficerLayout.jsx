import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Activity, Bell, BriefcaseBusiness, Building2, CalendarDays, ChartColumn, ClipboardCheck, FileBarChart, Files, GraduationCap, LayoutDashboard, Megaphone, Settings, ShieldCheck, Upload, Users } from 'lucide-react'
import WorkspaceFrame from './WorkspaceFrame'
import SidebarNavItem from './SidebarNavItem'
import DropdownMenu from '../ui/DropdownMenu'
import { Avatar } from '../ui/Display'
import { useOfficer } from '../../features/officer/context'

const groups = [
  ['Overview', [['Dashboard','dashboard',LayoutDashboard]]],
  ['Student administration', [['Students','students',Users],['Academic verification','verification',ClipboardCheck],['Bulk import','students/import',Upload]]],
  ['Recruitment management', [['Companies','companies',Building2],['Placement drives','drives',BriefcaseBusiness],['Applications','applications',Files],['Recruitment tracking','recruitment',Activity],['Interviews','interviews',CalendarDays],['Offers','offers',GraduationCap]]],
  ['Institutional management', [['Placement policies','policies',ShieldCheck],['Analytics','analytics',ChartColumn],['Reports','reports',FileBarChart],['Announcements','announcements',Megaphone]]],
  ['Account', [['Notifications','notifications',Bell],['Settings','settings',Settings]]],
]
export default function OfficerLayout() {
  const { state } = useOfficer()
  const location = useLocation()
  const navigate = useNavigate()
  const parts = location.pathname.split('/').filter(Boolean)
  const section = parts[1] || 'dashboard'
  const label = groups.flatMap(([, links]) => links).find(([, slug]) => section === slug || section.startsWith(slug.split('/')[0]))?.[0] || 'Officer portal'
  return <WorkspaceFrame home="/officer/dashboard" title={label} subtitle="Placement officer workspace" footer="Phase 2D / Officer demonstration"
    navigation={(compact, close) => <nav aria-label="Officer navigation" className="space-y-4">{groups.map(([group, links]) => <div key={group}>
      {!compact && <p className="eyebrow mb-2 px-3">{group}</p>}
      {links.map(([text, slug, icon]) => <SidebarNavItem key={slug} label={text} to={`/officer/${slug}`} icon={icon} collapsed={compact} end={slug === 'dashboard'} onClick={close} />)}
    </div>)}</nav>}
    headerActions={<><Link className="btn btn-ghost" aria-label={`Officer notifications: ${state.notifications.filter(n=>!n.read).length} unread`} to="/officer/notifications"><Bell size={18}/>{state.notifications.filter(n=>!n.read).length}</Link>
      <DropdownMenu label="Officer account menu" items={[
        {label:'Officer settings', onSelect:()=>navigate('/officer/settings')},
        {label:'Student demo', onSelect:()=>navigate('/student/dashboard')},
        {label:'Recruiter demo', onSelect:()=>navigate('/recruiter/dashboard')},
        {label:'Exit demo', onSelect:()=>navigate('/status')},
      ]}><Avatar name="Aarav Officer" size="sm"/></DropdownMenu></>}
    banner={<><span>Officer portal demo · Synthetic institutional data · Changes last in this workspace</span><span>Lantern Vale Institute · 14 February 2027 · 09:00 IST</span>
      {section !== 'dashboard' && <nav aria-label="Breadcrumb" className="w-full"><Link className="text-link" to="/officer/dashboard">Dashboard</Link> / {label}</nav>}</>}
  />
}
