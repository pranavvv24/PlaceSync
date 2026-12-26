import { MapPin, ArrowUpRight, CalendarDays, Check, Circle, Gift } from 'lucide-react'
import { Button } from '../ui/Button'
import { StatusBadge, ProgressBar } from '../ui/Display'

export function EligibilityStatus({ eligible }) { return <StatusBadge tone={eligible ? 'success' : 'warning'}>{eligible ? 'Eligible' : 'Criteria not met'}</StatusBadge> }
export function ApplicationStatus({ status, tone }) { return <StatusBadge tone={tone}>{status}</StatusBadge> }
export function PlacementDriveCard({ drive, onDetails }) {
  return <article className="rounded-xl border border-line p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-alt text-xs font-semibold">{drive.initials}</span>
        <div><h3 className="!text-sm">{drive.company}</h3><p className="mt-1 text-xs text-secondary">{drive.role}</p></div></div>
    </div>
    <div className="my-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-secondary"><span className="flex items-center gap-1"><MapPin size={13} />{drive.location}</span><span className="font-semibold text-ink">{drive.package}</span><span>Closes {drive.deadline}</span></div>
    <div className="flex flex-wrap items-center justify-between gap-2"><EligibilityStatus eligible={drive.eligible} />
      <Button variant="ghost" onClick={() => onDetails(drive)} className="!min-h-9 !px-2 !text-xs">View preview<ArrowUpRight size={14} /></Button></div>
  </article>
}
export function RecruitmentStage({ stages = ['Applied', 'Assessment', 'Interview', 'Decision'], current = 2 }) {
  return <ol aria-label="Recruitment progress" className="grid grid-cols-4 gap-2">{stages.map((stage, index) =>
    <li key={stage} aria-current={index === current ? 'step' : undefined} className="relative">
      <div className={`mb-2 flex size-7 items-center justify-center rounded-full ${index <= current ? 'bg-brand-soft text-brand-text' : 'bg-surface-alt text-secondary'}`}>
        {index < current ? <Check size={14} /> : <Circle size={index === current ? 10 : 8} fill={index === current ? 'currentColor' : 'none'} />}
      </div><p className={`text-[11px] ${index === current ? 'font-semibold text-brand-text' : 'text-secondary'}`}>{stage}</p>
      <span className="sr-only">{index < current ? 'Completed' : index === current ? 'Current' : 'Pending'}</span>
    </li>)}</ol>
}
export function SkillMatchIndicator({ matched, total }) {
  return total ? <ProgressBar label={`${matched} of ${total} required skills matched`} value={Math.round(matched / total * 100)} />
    : <p className="text-sm text-secondary">No required skills specified.</p>
}
export function InterviewSummary({ interview }) {
  return <div className="space-y-4"><div className="flex items-center gap-3">
    <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-text"><CalendarDays size={21} /></span>
    <div><p className="font-semibold">{interview.date} 2027</p><p className="text-xs text-secondary">{interview.time}</p></div>
  </div><div><h3 className="!text-sm">{interview.company}</h3><p className="mt-1 text-xs text-secondary">{interview.round}</p></div>
    <p className="text-xs text-secondary">{interview.mode}</p></div>
}
export function OfferSummary() {
  return <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line p-5"><div>
    <div className="mb-2 flex items-center gap-2 font-semibold"><Gift size={18} className="text-brand-text" />Cedar Networks</div>
    <p className="text-sm text-secondary">Cloud associate · Chennai · Fictional offer</p></div>
    <div><p className="text-xl font-semibold">₹8.6 LPA</p><StatusBadge tone="info">Example offer</StatusBadge></div>
  </div>
}
