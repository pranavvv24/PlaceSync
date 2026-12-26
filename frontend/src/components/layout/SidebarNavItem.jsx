import { NavLink } from 'react-router-dom'
import Tooltip from '../ui/Tooltip'

export default function SidebarNavItem({ label, icon: Icon, to, collapsed, onClick, end = true }) {
  const content = <><Icon size={19} className="shrink-0" />{!collapsed && <span>{label}</span>}</>
  const className = `nav-item ${collapsed ? 'justify-center !px-0' : ''}`
  const control = to
    ? <NavLink to={to} end={end} className={className} aria-label={collapsed ? label : undefined} onClick={onClick}>{content}</NavLink>
    : <button type="button" className={className} aria-label={collapsed ? label : undefined} onClick={onClick}>{content}</button>
  return collapsed ? <Tooltip label={label}>{control}</Tooltip> : control
}
