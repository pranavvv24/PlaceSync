import { useState } from 'react'
import { ArrowUpRight, Bookmark, BriefcaseBusiness, Copy, Info, Plus } from 'lucide-react'
import Brand from '../components/shared/Brand'
import ThemeSwitcher from '../components/shared/ThemeSwitcher'
import { Button, IconButton } from '../components/ui/Button'
import { Avatar, BentoGrid, Breadcrumb, Card, EmptyState, ErrorState, MetricCard, ProgressBar, Skeleton, Spinner, StatusBadge } from '../components/ui/Display'
import Dialog from '../components/ui/Dialog'
import DropdownMenu from '../components/ui/DropdownMenu'
import Tabs from '../components/ui/Tabs'
import Tooltip from '../components/ui/Tooltip'
import { ApplicationStatus, EligibilityStatus, InterviewSummary, OfferSummary, PlacementDriveCard, RecruitmentStage, SkillMatchIndicator } from '../components/shared/Recruitment'
import FormExamples from '../features/preview/FormExamples'
import TableExample from '../features/preview/TableExample'
import { drives, interviews } from '../features/preview/demoData'
import { useToast } from '../hooks/useToast'

const palette = [
  ['Primary', '--brand', '#4F46E5'], ['Accent', '--accent', '#818CF8'],
  ['Canvas', '--canvas', 'Theme-aware'], ['Surface', '--surface', 'Theme-aware'],
  ['Success', '--success', '#10B981'], ['Warning', '--warning', '#F59E0B'],
  ['Error', '--error', '#EF4444'], ['Information', '--info', '#3B82F6'],
]
export default function DesignShowcasePage() {
  const notify = useToast()
  const [dialog, setDialog] = useState(false)
  const [tab, setTab] = useState('active')
  const [retried, setRetried] = useState(false)
  const [saved, setSaved] = useState(false)
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><Breadcrumb items={[{ label: 'Workspace', to: '/preview/student' }, { label: 'Design system' }]} />
        <h1 className="mt-3">Designed for clarity<span className="text-brand-text">.</span></h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary">The building blocks of PlaceSync. Explore the identity, try the interactions, and make this foundation your own.</p></div>
      <StatusBadge tone="info">Phase 2A · Interactive reference</StatusBadge>
    </div>
    <nav aria-label="Showcase sections" className="flex flex-wrap gap-2">
      {[['identity', 'Foundations'], ['actions', 'Actions'], ['forms', 'Forms'], ['opportunities', 'Data & tables'], ['patterns', 'Recruitment'], ['feedback', 'Feedback']].map(([id, label]) =>
        <a key={id} href={`#${id}`} className="btn btn-outline !min-h-9 !px-3 !text-xs">{label}</a>)}
    </nav>
    <section id="identity" className="scroll-mt-6">
      <BentoGrid>
        <Card className="span-4" title="A connected next chapter" description="Original PlaceSync identity">
          <div className="my-7 flex justify-center rounded-xl bg-surface-alt py-10"><Brand /></div>
          <p className="text-sm leading-relaxed text-secondary">An open book, two connected pages, and an upward path. Education meeting opportunity.</p>
          <div className="mt-6"><ThemeSwitcher /></div>
        </Card>
        <Card className="span-8" title="Midnight Indigo" description="Semantic colours adapt to their context. Status text uses accessible companion colours.">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{palette.map(([name, token, hex]) => <div key={token}>
            <div className="mb-2 h-16 rounded-lg border border-line" style={{ background: `var(${token})` }} />
            <p className="text-xs font-semibold">{name}</p><p className="mt-1 text-[11px] text-secondary">{hex}</p>
          </div>)}</div>
        </Card>
        <Card className="span-8" title="Typography" description="Locally bundled Inter Variable · Consistent scale, comfortable reading">
          <div className="space-y-4"><p className="text-[30px] font-semibold tracking-tight">Your future, in focus.</p>
            <p className="text-[22px] font-semibold tracking-tight">A clearer path to your next opportunity</p>
            <p className="text-base font-semibold">Thoughtful decisions start with clear information.</p>
            <p className="text-sm leading-relaxed text-secondary">Body / 14px — Explore placement opportunities, understand requirements, and prepare with confidence.</p>
            <p className="text-xs text-secondary">Supporting text / 12px · Details belong where they are useful.</p>
          </div>
        </Card>
        <Card className="span-4" title="Rhythm & shape" description="A simple, four-pixel spacing system">
          <div className="space-y-3">{[4, 8, 12, 16, 24, 32].map(value => <div key={value} className="flex items-center gap-3"><span className="w-6 text-xs text-secondary">{value}</span><div className="h-3 rounded-sm bg-accent" style={{ width: `${value * 4}px` }} /></div>)}</div>
          <p className="mt-5 text-xs leading-relaxed text-secondary">8px controls · 14px cards<br />20–24px padding · 150–200ms transitions</p>
        </Card>
      </BentoGrid>
    </section>
    <section id="actions" className="scroll-mt-6"><Card title="Actions with purpose" description="One component, five variants. Every action has visible keyboard focus.">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => notify('Primary action preview. No records changed.')}><Plus size={16} />Primary</Button>
        <Button variant="secondary" onClick={() => notify('Secondary action preview.')}>Secondary</Button>
        <Button variant="outline" onClick={() => notify('Outline action preview.')}>Outline</Button>
        <Button variant="ghost" onClick={() => notify('Ghost action preview.')}>Ghost<ArrowUpRight size={15} /></Button>
        <Button variant="destructive" onClick={() => setDialog(true)}>Destructive</Button>
        <Button disabled>Disabled</Button><Button loading>Loading example</Button>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-5">
        <Tooltip label="Bookmark this example"><IconButton label="Bookmark example" aria-pressed={saved} onClick={() => setSaved(!saved)}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'} /></IconButton></Tooltip>
        <span className="text-xs text-secondary">{saved ? 'Bookmarked for this session' : 'Hover or focus for tooltip'}</span>
        <DropdownMenu label="Example actions" items={[
          { label: 'Review component', onSelect: () => setDialog(true) },
          { label: 'Show notification', onSelect: () => notify('Components communicate through props and local state.') },
        ]} />
        <Button variant="outline" onClick={() => setDialog(true)}>Open dialog</Button>
        <Button variant="outline" onClick={() => notify('This is a demonstration toast. Nothing was saved.')}><Info size={16} />Show toast</Button>
      </div>
    </Card></section>
    <section id="forms" className="scroll-mt-6"><Card title="Forms that guide" description="Explicit labels, useful validation and familiar native controls."><FormExamples /></Card></section>
    <section id="opportunities" className="scroll-mt-6 space-y-5">
      <BentoGrid><MetricCard className="span-4" label="Eligible opportunities" value="3" note="Synthetic demonstration metric" icon={BriefcaseBusiness} />
        <Card className="span-8" title="A flexible Bento system" description="12 columns on desktop. Content stacks naturally on smaller screens.">
          <ProgressBar value={75} label="Sample profile completeness" />
          <div className="mt-5 flex items-center gap-3"><Avatar name="Aanya Shah" /><div><p className="text-sm font-medium">Aanya Shah</p><p className="text-xs text-secondary">Fictional student · Computer Science</p></div></div>
        </Card></BentoGrid>
      <Card title="Opportunities table" description="Search and pagination operate on the same fictional dataset as the student concept."><TableExample /></Card>
    </section>
    <section id="patterns" className="scroll-mt-6"><Card title="Recruitment, made readable" description="Illustrative patterns for future placement workflows.">
      <Tabs value={tab} onChange={setTab} label="Recruitment examples" tabs={[{ id: 'active', label: 'Opportunities' }, { id: 'progress', label: 'Progress & skills' }, { id: 'offer', label: 'Interviews & offers' }]}>
        {tab === 'active' && <div className="grid gap-4 md:grid-cols-2">{drives.slice(0, 2).map(drive => <PlacementDriveCard key={drive.id} drive={drive} onDetails={() => setDialog(true)} />)}</div>}
        {tab === 'progress' && <div className="space-y-6"><div className="flex flex-wrap gap-2"><EligibilityStatus eligible /><EligibilityStatus eligible={false} /><ApplicationStatus status="Under review" tone="info" /><ApplicationStatus status="Not selected" tone="error" /></div><RecruitmentStage /><SkillMatchIndicator matched={6} total={8} /><p className="text-xs text-secondary">Skill coverage is not a hiring probability.</p></div>}
        {tab === 'offer' && <div className="grid gap-6 md:grid-cols-2"><InterviewSummary interview={interviews[0]} /><OfferSummary /></div>}
      </Tabs>
    </Card></section>
    <section id="feedback" className="scroll-mt-6"><BentoGrid>
      <Card className="span-4" title="Loading"><Spinner label="Loading example" /><div className="mt-5 space-y-3"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-4/5" /><Skeleton className="h-20 w-full" /></div></Card>
      <Card className="span-4" title="Empty"><EmptyState title="No interviews yet" description="An interview schedule will appear here when available." /></Card>
      <Card className="span-4" title="Recovery">{retried ? <div role="status" className="py-5"><StatusBadge tone="success">Example recovered</StatusBadge><p className="my-4 text-sm text-secondary">The retry changed local UI state only.</p><Button variant="outline" onClick={() => setRetried(false)}>Show error again</Button></div> : <ErrorState onRetry={() => setRetried(true)} />}</Card>
    </BentoGrid></section>
    <div className="flex items-start gap-3 rounded-xl border border-line p-5"><Copy size={19} className="shrink-0 text-brand-text" /><p className="text-sm text-secondary">Make it yours: change semantic values in <code className="text-ink">src/styles/theme.css</code>. Components inherit the palette, spacing and shape.</p></div>
    <Dialog open={dialog} onClose={() => setDialog(false)} title="A focused conversation">
      <p className="text-sm leading-relaxed text-secondary">Dialogs keep focus on one task. Try Tab and Shift+Tab, then press Escape. Focus returns to the control that opened this example. No data is changed.</p>
      <div className="mt-6 flex justify-end gap-3"><Button variant="outline" onClick={() => setDialog(false)}>Cancel</Button><Button onClick={() => { setDialog(false); notify('Dialog example confirmed. No records changed.') }}>Confirm example</Button></div>
    </Dialog>
  </div>
}
