import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Activity, Bell, BriefcaseBusiness, Building2, CalendarDays, ChartColumn, ClipboardCheck, FileBarChart, Files, GraduationCap, LayoutDashboard, Megaphone, Settings, ShieldCheck, Upload, Users } from 'lucide-react'
import WorkspaceFrame from './WorkspaceFrame'
import SidebarNavItem from './SidebarNavItem'
import DropdownMenu from '../ui/DropdownMenu'
import { Avatar } from '../ui/Display'
import { useOfficer } from '../../features/officer/context'

const groups = [
  ['Overview', [['Dashboard','dashboard',LayoutDashboard]]],
  ['Student management', [['Students','students',Users],['Academic verification','verification',ClipboardCheck],['Bulk import','students/import',Upload]]],
  ['Companies & drives', [['Companies','companies',Building2],['Placement drives','drives',BriefcaseBusiness]]],
  ['Recruitment operations', [['Applications','applications',Files],['Recruitment tracking','recruitment',Activity],['Interviews','interviews',CalendarDays],['Offers','offers',GraduationCap]]],
  ['Policies & insights', [['Placement policies','policies',ShieldCheck],['Analytics','analytics',ChartColumn],['Reports','reports',FileBarChart]]],
  ['Communication', [['Announcements','announcements',Megaphone],['Notifications','notifications',Bell]]],
  ['Account', [['Settings','settings',Settings]]],
]
export default function OfficerLayout() {
  const { state } = useOfficer()
  const location = useLocation()
  const navigate = useNavigate()
  const parts = location.pathname.split('/').filter(Boolean)
  const section = parts[1] || 'dashboard'
  const label = groups.flatMap(([, links]) => links).find(([, slug]) => location.pathname === `/officer/${slug}`)?.[0] ||
    groups.flatMap(([, links]) => links).find(([, slug]) => section === slug)?.[0] || 'Officer portal'
  const detail = parts.length > 2 && !['import','create'].includes(parts[2])
  return <WorkspaceFrame home="/officer/dashboard" title={label} subtitle="Placement officer workspace" footer="Phase 2D / Officer demonstration"
    navigation={(compact, close) => <nav aria-label="Officer navigation" className="space-y-4">{groups.map(([group, links]) => <div key={group}>
      {!compact && <p className="eyebrow mb-2 px-3">{group}</p>}
      {links.map(([text, slug, icon]) => <SidebarNavItem key={slug} label={text} to={`/officer/${slug}`} icon={icon} collapsed={compact} end={slug === 'dashboard' || (slug === 'students' && location.pathname === '/officer/students/import')} onClick={close} />)}
    </div>)}</nav>}
    headerActions={<><Link className="btn btn-ghost" aria-label={`Officer notifications: ${state.notifications.filter(n=>!n.read).length} unread`} to="/officer/notifications"><Bell size={18}/>{state.notifications.filter(n=>!n.read).length}</Link>
      <DropdownMenu label="Officer account menu" items={[
        {label:'Officer settings', onSelect:()=>navigate('/officer/settings')},
        {label:'Student demo', onSelect:()=>navigate('/student/dashboard')},
        {label:'Recruiter demo', onSelect:()=>navigate('/recruiter/dashboard')},
        {label:'Exit demo', onSelect:()=>navigate('/status')},
      ]}><Avatar name="Aarav Officer" size="sm"/></DropdownMenu></>}
    banner={<><span>Officer portal demo · Synthetic institutional data · Changes last in this workspace</span><span>Lantern Vale Institute · 14 February 2027 · 09:00 IST</span>
      {section !== 'dashboard' && <nav aria-label="Breadcrumb" className="w-full"><Link className="text-link" to="/officer/dashboard">Dashboard</Link> / {detail ? <><Link className="text-link" to={`/officer/${section}`}>{label}</Link> / <span aria-current="page">{parts.at(-1) === 'edit' ? 'Edit preview' : 'Record'}</span></> : <span aria-current="page">{label}</span>}</nav>}</>}
  />
}
