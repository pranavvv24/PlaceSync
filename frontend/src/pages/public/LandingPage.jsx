import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, Building2, CalendarDays, FileCheck2, ListChecks, UserRound } from 'lucide-react'
import { BentoGrid, Card, StatusBadge } from '../../components/ui/Display'
import { audiences, capabilities, driveExample, questions } from '../../features/public/content'
import usePageDetails from '../../hooks/usePageDetails'

function DriveExample() {
  return <figure className="sample-frame">
    <figcaption className="mb-4 flex items-center justify-between gap-2"><span className="eyebrow">Drive brief / 01</span><StatusBadge>Synthetic example</StatusBadge></figcaption>
    <div className="panel"><BriefcaseBusiness className="mb-5 text-brand-text" />
      <p className="text-secondary">{driveExample.company}</p><h2>{driveExample.title}</h2>
      <dl className="my-4 divide-y divide-line border-y border-line">{driveExample.checks.map(([label, detail, status], index) =>
        <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-3"><dt>{label}<small className="block text-secondary">{detail}</small></dt>
          <dd><StatusBadge tone={index ? 'warning' : 'success'}>{status}</StatusBadge></dd></div>)}</dl>
      <p className="flex items-center gap-2 text-sm"><CalendarDays size={16} /> Next stage: profile review</p>
    </div><p className="mt-3 text-xs text-muted">Illustrative workflow · No live eligibility assessment</p>
  </figure>
}

const steps = [
  [UserRound, 'Build a profile', 'Students record their academics, interests and skills.'],
  [FileCheck2, 'Verify and coordinate', 'Institutions verify records and coordinate opportunities.'],
  [ListChecks, 'Discover and participate', 'Students review eligible drives and take part in recruitment.'],
  [Building2, 'Manage outcomes', 'Institutions and recruiters record decisions and track progress.'],
]

export default function LandingPage() {
  usePageDetails('Campus placements', 'Explore campus recruitment workflows and institution-led onboarding for students, placement officers and recruiters.')
  return <>
    <section className="border-b border-line bg-surface"><div className="site-width hero-grid">
      <div><p className="eyebrow mb-5 text-brand-text">Campus placement / Decision support</p>
        <h1 className="hero-title">Campus placements,<br /><span className="text-brand-text">connected and simplified.</span></h1>
        <p className="lead">One shared recruitment workflow for students, placement officers and recruiters. Understand requirements, coordinate each round and keep people in control of decisions.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn btn-primary" to="/register">Get started <ArrowRight size={16} /></Link><Link className="btn btn-outline" to="/#how-it-works">See how it works</Link></div>
      </div><DriveExample />
    </div></section>
    <div className="site-width">
      <section className="site-section" id="features" tabIndex={-1}><p className="eyebrow">01 / Platform capabilities</p><h2>A clearer path through recruitment</h2>
        <p className="section-intro">Planned platform capabilities. Today you can explore the interface and try onboarding with fictional details.</p>
        <BentoGrid>{capabilities.map(([title, ...items]) => <Card key={title} className="span-4"><h3>{title}</h3><ul className="mt-4 space-y-3 border-l-2 border-accent pl-4 text-muted">{items.map(item => <li key={item}>{item}</li>)}</ul></Card>)}</BentoGrid>
      </section>
      <section className="site-section"><p className="eyebrow">02 / Role-based workflows</p><h2>Three perspectives on one drive</h2>
        {audiences.map(([id, label, intent, heading, body]) => <section className="role-row" key={id} id={id} tabIndex={-1}>
          <p className="eyebrow text-brand-text">{label}</p><div><h3>{heading}</h3><p className="mt-2 max-w-2xl text-muted">{body}</p></div>
          <Link className="text-link" to={`/register?intent=${intent}`}>Explore onboarding <span className="sr-only">for {label}</span><ArrowRight size={15} /></Link></section>)}
      </section>
      <section id="how-it-works" tabIndex={-1} className="site-section"><p className="eyebrow">03 / How it works</p><h2>From profile to placement outcome</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([Icon, label, body], index) => <li key={label} className="border-t border-line pt-4">
          <div className="mb-4 flex items-center justify-between text-brand-text"><Icon size={22} /><span className="eyebrow">Step 0{index + 1}</span></div><h3>{label}</h3><p className="mt-2 text-muted">{body}</p></li>)}</ol>
      </section>
      <section className="panel"><p className="eyebrow">Platform principles</p><h2 className="mt-2">Explain the criteria. Keep decisions human.</h2>
        <p className="mt-3 max-w-3xl text-muted">Our design calls for transparent eligibility requirements and readable reasons for each result. Role-based access should limit who can view student information. Academic verification belongs to institutional staff, and recruitment decisions belong to people.</p></section>
      <section id="faq" tabIndex={-1} className="site-section"><p className="eyebrow">04 / Frequently asked questions</p><h2>Before you get started</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">{questions.map(([question, answer]) => <details key={question}><summary className="py-4 font-semibold">{question}</summary><p className="max-w-3xl pb-5 text-muted">{answer}</p></details>)}</div>
      </section>
      <section className="mb-12 rounded-xl bg-brand-soft p-6 sm:p-9"><h2>Find your onboarding path</h2><p className="my-3 text-muted">Explore the student, institution or recruiter interface.</p>
        <div className="flex flex-wrap gap-3"><Link to="/register" className="btn btn-primary">Explore onboarding</Link><Link to="/accept-invitation" className="btn btn-outline">Already invited?</Link></div></section>
    </div>
  </>
}
