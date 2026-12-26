import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FormField, Select } from '../../components/ui/Forms'
import { Button } from '../../components/ui/Button'
import DraftField from '../../components/shared/DraftField'
import PasswordPair from '../../features/auth/PasswordPair'
import { emptyPasswordPair } from '../../features/auth/validation'
import PreviewForm from '../../features/auth/PreviewForm'
import usePreviewForm from '../../features/auth/usePreviewForm'
import { invitationExample } from '../../features/auth/invitationExample'

function ActivationForm({ invitation }) {
  const form = usePreviewForm(invitation ? { name: '', ...emptyPasswordPair } : emptyPasswordPair,
    invitation ? 'Activation draft checked. No invitation was accepted or permissions assigned.' : 'Draft checked. No password was changed.')
  return <PreviewForm form={form} action={invitation ? 'Preview activation' : 'Check reset draft'}>
    {invitation && <><dl className="space-y-2 rounded-lg bg-surface-alt p-4"><dt className="eyebrow">Fictional invitation</dt>
      <dd>{invitationExample.institution}</dd><dd>{invitationExample.role} · {invitationExample.email}</dd></dl>
      <DraftField form={form} label="Full name" name="name" autoComplete="name" /></>}
    <PasswordPair form={form} />
  </PreviewForm>
}

function Verification({ state }) {
  const [resent, setResent] = useState(false)
  return <><p>{state === 'Verified' ? 'Verified example: this is how confirmation would appear. No email address was verified.' :
    state === 'Expired' ? 'This example verification link has expired. You would need new instructions.' :
    'Pending example: in a connected service, open the verification message in your institutional inbox.'}</p>
    {state !== 'Verified' && <Button className="mt-4" variant="outline" onClick={() => setResent(true)}>Preview resend</Button>}
    <p className="form-feedback" role="status">{resent && 'Resend preview complete. No email was sent.'}</p></>
}

export default function LinkExamples({ page }) {
  const verification = page === 'verify-email'
  const invitation = page === 'accept-invitation'
  const options = verification ? ['Pending', 'Verified', 'Expired'] : ['Usable', 'Invalid', 'Expired']
  const [state, setState] = useState(options[0])
  return <div className="space-y-5"><FormField label="Example link state">{props =>
    <Select {...props} value={state} onChange={e => setState(e.target.value)}>{options.map(item => <option key={item}>{item}</option>)}</Select>}</FormField>
    {verification ? <Verification key={state} state={state} /> : state === 'Usable' ? <ActivationForm invitation={invitation} /> :
      <div role="status" className="rounded-lg bg-surface-alt p-4"><h2>{state} {invitation ? 'invitation' : 'reset link'}</h2>
        <p className="my-2">This example cannot be used for {invitation ? 'activation' : 'password recovery'}.</p>
        <Link className="text-link" to={invitation ? '/register' : '/forgot-password'}>{invitation ? 'Explore an access request' : 'Return to recovery'}</Link></div>}
  </div>
}
