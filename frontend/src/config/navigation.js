import { LayoutDashboard, BriefcaseBusiness, Files, CalendarDays, Code2, SlidersHorizontal, Gift, Users, Building2, ChartNoAxesCombined, ClipboardList } from 'lucide-react'

// Preview configuration only. Role authorization will belong to the backend.
export const navigation = {
  student: [
    ['Overview', LayoutDashboard, '/preview/student'], ['Placement drives', BriefcaseBusiness],
    ['Applications', Files], ['Interviews', CalendarDays], ['My skills', Code2],
    ['Eligibility simulator', SlidersHorizontal], ['Offers', Gift],
  ],
  officer: [
    ['Overview', LayoutDashboard], ['Students', Users], ['Companies', Building2],
    ['Placement drives', BriefcaseBusiness], ['Placement policies', SlidersHorizontal], ['Analytics', ChartNoAxesCombined],
  ],
  recruiter: [
    ['Overview', LayoutDashboard], ['Company profile', Building2], ['Job openings', BriefcaseBusiness],
    ['Candidates', Users], ['Interviews', CalendarDays], ['Offers', ClipboardList],
  ],
}
