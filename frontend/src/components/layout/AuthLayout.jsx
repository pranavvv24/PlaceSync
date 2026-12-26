import { Link } from 'react-router-dom'
import { ArrowLeft, FileCheck2 } from 'lucide-react'
import Brand from '../shared/Brand'
import ThemeSwitcher from '../shared/ThemeSwitcher'
import { ForgotForm, LoginForm, RegisterForm } from '../../pages/auth/AccessForms'
import LinkExamples from '../../pages/auth/LinkExamples'
import usePageDetails from '../../hooks/usePageDetails'

const copy = {
  login: ['Sign in', 'Explore the sign-in experience with fictional details.'],
  register: ['Choose your onboarding path', 'Start with the role that describes your work. Your selection is an intent, not a permission.'],
  'forgot-password': ['Recover your password', 'Preview how to request recovery instructions.'],
  'reset-password': ['Set a new password', 'Explore a password reset using an example link.'],
  'verify-email': ['Verify your email', 'Explore the steps for confirming an institutional address.'],
  'accept-invitation': ['Accept an invitation', 'Review a fictional invitation and explore account activation.'],
}
const forms = { login: LoginForm, register: RegisterForm, 'forgot-password': ForgotForm }

export default function AuthLayout({ page }) {
  const [title, description] = copy[page]
  const Form = forms[page] || LinkExamples
  usePageDetails(title, description)
  return <><a href="#public-main" className="skip-link btn btn-primary">Skip to form</a>
    <header className="border-b border-line bg-surface"><div className="site-width flex min-h-16 items-center justify-between gap-2"><Link to="/" aria-label="PlaceSync home"><Brand /></Link><ThemeSwitcher responsiveLabels /></div></header>
    <main className="auth-grid" id="public-main" tabIndex={-1}>
      <aside className="auth-aside"><FileCheck2 size={32} className="mb-7 text-brand-text" /><p className="eyebrow">Institution-led onboarding</p>
        <p className="my-4 text-3xl font-semibold tracking-tight">The right access starts with the right checks.</p>
        <p className="leading-relaxed text-muted">Student membership, staff approval and recruiter drive assignments are distinct checks in the planned platform.</p>
        <Link className="text-link mt-6" to="/#how-it-works">How PlaceSync works</Link></aside>
      <section className="auth-form"><p className="eyebrow text-brand-text">Account access / Interface preview</p><h1 className="mt-3">{title}</h1>
        <p className="mt-2 text-muted">{description}</p><p className="my-5 border-l-2 border-accent pl-3 text-sm text-muted">Use fictional details only. No account changes or messages are sent.</p>
        <Form page={page} />
        <div className="mt-6 flex flex-wrap gap-5 border-t border-line pt-4">{page !== 'login' && <Link className="text-link" to="/login"><ArrowLeft size={14} /> Back to sign in</Link>}
          {page === 'register' && <Link className="text-link" to="/verify-email">Email verification example</Link>}
          <Link className="text-link" to="/">Platform home</Link></div>
      </section>
    </main></>
}
