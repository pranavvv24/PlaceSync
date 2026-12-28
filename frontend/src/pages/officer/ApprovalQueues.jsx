import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState, StatusBadge } from '../../components/ui/Display'
import { FormField, Input } from '../../components/ui/Forms'
import { useDemo } from '../../features/demo/context'
import { demoCommand } from '../../features/recruiter/commands'

function ReviewRow({ item, type, onResult }) {
  const { state, dispatch } = useDemo()
  const [reason, setReason] = useState('')
  const isDrive = type === 'drive'
  const id = isDrive ? {driveId:item.id} : {institutionId:item.id}
  function act(command) {
    const action = {type:`${type}/${command}`,actor:'officer',...id,reason,commandId:`review-${state.recruiter.activity.length+1}`}
    const outcome=demoCommand(state,action)
    if(outcome.result.ok) dispatch(action)
    onResult(outcome.result.message)
  }
  return <div className="border-t border-line py-4">
    <div className="flex flex-wrap justify-between gap-2"><p className="font-medium">{isDrive ? item.title : item.name}</p><StatusBadge tone="warning">{item.status}</StatusBadge></div>
    <p className="mt-1 text-sm text-secondary">{isDrive ? `Company: Lumen Quay · ${item.annual?.toLocaleString('en-IN')} annual INR` : item.purpose}</p>
    {item.reviewReason && <p className="mt-2">Review reason: {item.reviewReason}</p>}
    {item.status === 'Pending' || item.status === 'Pending approval' ? <>
      <div className="my-3 max-w-lg"><FormField label={`Review reason for ${item.title || item.name}`} hint="Required to reject or request corrections.">{props => <Input {...props} value={reason} onChange={e => setReason(e.target.value)}/>}</FormField></div>
      <div className="flex flex-wrap gap-2"><Button onClick={() => act('approve')}>Approve</Button>
        <Button variant="outline" disabled={reason.trim().length < 3} onClick={() => act('requestChanges')}>Request corrections</Button>
        <Button variant="outline" disabled={reason.trim().length < 3} onClick={() => act('reject')}>Reject</Button></div>
    </> : isDrive && item.status === 'Approved' ? <Button onClick={() => act('publish')}>Publish approved drive</Button> : null}
  </div>
}
export default function ApprovalQueues({ type }) {
  const { state } = useDemo()
  const [message, setMessage] = useState('')
  const rows = type === 'drive' ? state.recruiter.drives.filter(d => ['Pending approval','Approved'].includes(d.status)) :
    state.recruiter.institutions.filter(i => i.status === 'Pending')
  return <Card title={type === 'drive' ? 'Recruiter drive approvals' : 'Institutional participation requests'}>
    <p className="text-sm text-secondary">Decisions update this shared demonstration session. A reason is required for rejection or corrections.</p>
    {message && <p role="status" className="mt-3 rounded-lg border border-line p-3 text-sm">{message}</p>}
    {rows.length ? rows.map(item => <ReviewRow key={item.id} item={item} type={type} onResult={setMessage}/>) :
      <EmptyState title="No pending requests" description="New recruiter submissions appear here during the current demonstration session."/>}
  </Card>
}
