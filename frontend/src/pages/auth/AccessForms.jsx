import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DraftField from '../../components/shared/DraftField'
import { Checkbox, RadioGroup } from '../../components/ui/Forms'
import usePreviewForm from '../../features/auth/usePreviewForm'
import PreviewForm from '../../features/auth/PreviewForm'
import PasswordPair from '../../features/auth/PasswordPair'
import { emptyPasswordPair } from '../../features/auth/validation'

export function LoginForm() {
  const form = usePreviewForm({ email: '', password: '' }, 'Form checked. No sign-in took place.')
  const [remember, setRemember] = useState(false)
  return <>
    <PreviewForm form={form} action="Sign in">
      <DraftField form={form} name="email" label="Email address" type="email" autoComplete="username" />
      <DraftField form={form} name="password" label="Password" type="password" autoComplete="current-password" />
      <div className="flex flex-wrap items-center justify-between gap-2"><Checkbox label="Remember me (preview)" checked={remember} onChange={e => setRemember(e.target.checked)} />
        <Link className="text-link" to="/forgot-password">Forgot password?</Link></div>
    </PreviewForm>
    <details className="my-4 text-sm text-muted"><summary>View sign-in error example</summary><p className="mt-2">We could not complete sign-in. Check your details and try again. This example did not check an account.</p></details>
    <Link className="text-link" to="/register">Explore registration or access requests</Link>
  </>
}

const intents = { student: 'Student', officer: 'Placement officer', recruiter: 'Recruiter' }
const descriptions = {
  student: 'Activation would require institutional membership checks. Only authorized staff verify academic records.',
  officer: 'Request institutional review or use an invitation. Selecting this path cannot grant staff access.',
  recruiter: 'Company approval and assignment to a drive would be required to review applicants.',
}
const drafts = {
  student: { name: '', email: '', institution: '', roll: '', ...emptyPasswordPair },
  officer: { institution: '', email: '' },
  recruiter: { name: '', company: '', email: '', designation: '' },
}
function OnboardingForm({ intent }) {
  const form = usePreviewForm(drafts[intent], 'Draft checked. No account was created and no access request was sent.')
  return <PreviewForm form={form} action={intent === 'student' ? 'Check registration draft' : 'Preview access request'}>
    <p className="text-muted">{descriptions[intent]}</p>
    {intent !== 'officer' && <DraftField form={form} name="name" label="Full name" autoComplete="name" />}
    {intent === 'recruiter' && <DraftField form={form} name="company" label="Company name" autoComplete="organization" />}
    {intent !== 'recruiter' && <DraftField form={form} name="institution" label="Institution" autoComplete="organization" />}
    <DraftField form={form} name="email" label={intent === 'student' ? 'Institutional email' : 'Official work email'} type="email" autoComplete="email" />
    {intent === 'recruiter' && <DraftField form={form} name="designation" label="Designation" autoComplete="organization-title" />}
    {intent === 'student' && <><DraftField form={form} name="roll" label="Registration or roll number" /><PasswordPair form={form} /></>}
  </PreviewForm>
}
export function RegisterForm() {
  const [params, setParams] = useSearchParams()
  const intent = Object.hasOwn(intents, params.get('intent')) ? params.get('intent') : 'student'
  return <div className="space-y-5">
    <RadioGroup label="Onboarding path" options={Object.values(intents)} value={intents[intent]} onChange={label =>
      setParams({ intent: Object.keys(intents).find(key => intents[key] === label) }, { replace: true })} />
    <OnboardingForm key={intent} intent={intent} />
    <Link className="text-link" to="/accept-invitation">Already invited? Preview activation</Link>
  </div>
}

export function ForgotForm() {
  const form = usePreviewForm({ email: '' }, 'In a connected service, an eligible account could receive instructions. No email was sent.')
  return <><PreviewForm form={form} action="Preview recovery instructions"><DraftField form={form} name="email" label="Email address" type="email" autoComplete="email" /></PreviewForm>
    <Link to="/reset-password" className="text-link mt-4">Explore reset example</Link></>
}
