import DraftField from '../../components/shared/DraftField'
import { minimumPasswordLength } from './validation'

export default function PasswordPair({ form }) {
  const { newPassword, confirm } = form.values
  return <>
    <DraftField form={form} name="newPassword" label="New password" type="password" autoComplete="new-password" hint={`Preview requirement: at least ${minimumPasswordLength} characters.`} />
    <DraftField form={form} name="confirm" label="Confirm password" type="password" autoComplete="new-password" />
    <ul className="space-y-1 text-xs text-muted" aria-label="Password requirements">
      <li>Length: {newPassword.length >= minimumPasswordLength ? 'Requirement met' : `At least ${minimumPasswordLength} characters needed`}</li>
      <li>Confirmation: {confirm && confirm === newPassword ? 'Passwords match' : 'Enter matching passwords'}</li>
    </ul>
  </>
}
