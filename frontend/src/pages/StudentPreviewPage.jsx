import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BriefcaseBusiness, Files, CalendarDays, ArrowRight, SlidersHorizontal, ArrowUpRight } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { BentoGrid, Card, MetricCard, StatusBadge } from '../components/ui/Display'
import { Button } from '../components/ui/Button'
import Dialog from '../components/ui/Dialog'
import { ApplicationStatus, InterviewSummary, PlacementDriveCard, RecruitmentStage, SkillMatchIndicator } from '../components/shared/Recruitment'
import { applications, demoDate, drives, interviews, skillCoverage } from '../features/preview/demoData'

export default function StudentPreviewPage() {
  const [selected, setSelected] = useState(null)
  const [simulator, setSimulator] = useState(false)
  const matched = skillCoverage.matched.length
  const total = matched + skillCoverage.missing.length
  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">Your next chapter</p><h1>Good morning, Aanya<span className="text-brand-text">.</span></h1>
        <p className="mt-2 text-sm text-secondary">A little clarity for your next big step. Here’s your placement overview.</p></div>
      <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-xs text-muted"><CalendarDays size={15} />Demo date · {demoDate}</div>
    </div>
    <BentoGrid>
      <MetricCard className="span-4" label="Eligible opportunities" value={drives.filter(drive => drive.eligible).length} note={`Across ${drives.length} fictional placement drives`} icon={BriefcaseBusiness} />
      <MetricCard className="span-4" label="Active applications" value={applications.length} note="One step closer to your next chapter" icon={Files} />
      <MetricCard className="span-4" label="Upcoming interviews" value={interviews.length} note="Next: technical round · 17 February" icon={CalendarDays} />
      <Card className="span-8" title="Opportunities worth exploring" description="A few matches from your fictional academic profile."
        action={<Link to="/design-system#opportunities" className="flex min-h-8 items-center gap-1 text-xs font-medium text-brand-text">Explore examples<ArrowUpRight size={14} /></Link>}>
        <div className="space-y-3">{drives.slice(0, 2).map(drive => <PlacementDriveCard key={drive.id} drive={drive} onDetails={setSelected} />)}</div>
      </Card>
      <Card className="span-4" title="Build your skill coverage" description="For the sample software engineer role">
        <div className="relative">
           <div className="chart"><ResponsiveContainer width="100%" height="100%" minWidth={0}>
             <PieChart aria-label={`Synthetic skill coverage chart: ${matched} of ${total} listed skills matched. Exact comparison follows.`}><Pie data={[{ name: 'Matched', value: matched }, { name: 'To develop', value: total - matched }]} dataKey="value"
              innerRadius={65} outerRadius={81} startAngle={90} endAngle={-270} stroke="none" isAnimationActive={false}>
              <Cell fill="var(--chart-primary)" /><Cell fill="var(--chart-secondary)" />
            </Pie></PieChart>
          </ResponsiveContainer></div>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-[32px] font-semibold tracking-tight">{Math.round(matched / total * 100)}%</span><span className="text-xs text-secondary">skill coverage</span></div>
        </div>
        <SkillMatchIndicator matched={matched} total={total} />
        <p className="mb-2 mt-5 text-xs font-medium">Your next learning topics</p>
        <div className="flex flex-wrap gap-2">{skillCoverage.missing.map(skill => <StatusBadge key={skill}>{skill}</StatusBadge>)}</div>
        <p className="mt-4 text-[11px] leading-relaxed text-secondary">A skill comparison, not a prediction of hiring success.</p>
      </Card>
      <Card className="span-8" title="Keep your momentum" description="Application progress · synthetic examples">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2"><div><h3 className="!text-sm">Meridian Systems</h3><p className="mt-1 text-xs text-secondary">Associate software engineer</p></div><ApplicationStatus status="Interview scheduled" tone="info" /></div>
        <RecruitmentStage />
        <div className="mt-6 border-t border-line pt-4">
          {applications.slice(1).map(application => <div key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
            <span className="text-sm">{drives.find(drive => drive.id === application.driveId).company}</span>
            <ApplicationStatus status={application.stage} tone={application.tone} />
          </div>)}
        </div>
      </Card>
      <Card className="span-4" title="On your calendar" description="Your next conversation">
        <InterviewSummary interview={interviews[0]} />
        <div className="mt-5 border-t border-line pt-4 text-xs text-secondary">A quiet space, a working camera, and a little preparation.</div>
      </Card>
      <section className="panel span-8 !bg-brand-soft">
        <div className="flex items-start gap-4"><span className="rounded-lg bg-surface p-3 text-brand-text"><SlidersHorizontal size={21} /></span>
          <div><p className="eyebrow !text-brand-text">Look ahead</p><h2 className="mt-1 !text-xl">What could your next semester unlock?</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">Explore the idea behind academic eligibility simulation. Your verified academic records always stay separate.</p>
            <Button variant="secondary" className="mt-4 !border-[var(--control-border)]" onClick={() => setSimulator(true)}>Explore the concept<ArrowRight size={16} /></Button>
          </div></div>
      </section>
      <Card className="span-4" title="A note from the placement desk">
        <p className="text-sm leading-relaxed text-muted">The sample interview preparation session is scheduled for 16 February.</p>
        <p className="mt-4 text-xs text-secondary">Fictional announcement · Design preview</p>
      </Card>
    </BentoGrid>
    <Dialog open={!!selected} onClose={() => setSelected(null)} title={selected?.company || 'Opportunity preview'}>
      <p className="mb-4 text-secondary">{selected?.role} · {selected?.package}</p>
      <div className="mb-5 flex flex-wrap gap-2">{selected?.skills.map(skill => <StatusBadge key={skill}>{skill}</StatusBadge>)}</div>
      <p className="text-sm leading-relaxed text-secondary">This fictional opportunity demonstrates the visual pattern. Applications and authoritative eligibility checks are planned for later phases.</p>
      <Button className="mt-5" onClick={() => setSelected(null)}>Back to overview</Button>
    </Dialog>
    <Dialog open={simulator} onClose={() => setSimulator(false)} title="Eligibility simulator · concept">
      <p className="leading-relaxed text-secondary">The planned simulator compares hypothetical academic improvements with placement criteria and explains which opportunities could become available. Phase 2A demonstrates this entry point only.</p>
      <Button className="mt-5" onClick={() => setSimulator(false)}>Understood</Button>
    </Dialog>
  </>
}
