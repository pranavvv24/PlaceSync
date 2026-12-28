import { Link } from 'react-router-dom'
import { Card, MetricCard, BentoGrid, StatusBadge } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { useDemo } from '../../features/demo/context'
import { date, driveById, lpa } from '../../features/student/data'
import { officerMetrics } from '../../features/recruiter/commands'
import WorkspacePage from '../../components/shared/WorkspacePage'

function Page({title,children}) { return <WorkspacePage title={title} context="Placement operations" intro="Shared synthetic records; decisions and permissions require future server enforcement.">{children}</WorkspacePage> }
export default function OfficerOperations({route}) {
  const {state}=useDemo()
  const apps=state.student.applications
  const resolve = id => state.student.drives.find(d=>d.id===id) || driveById(id)
  if(route==='applications'||route==='recruitment') return <Page title={route==='applications'?'Applications':'Recruitment tracking'}>
    <Card title={route === 'recruitment' ? 'Recruitment stages and applications' : 'Current student recruitment'} description="Named stages come from each drive. Officer stage transitions are not implemented in this view.">
      <DataTable caption="Institutional applications" rows={apps.map(a=>({id:a.id,drive:resolve(a.driveId)?.title || a.driveId,stage:resolve(a.driveId)?.rounds?.[a.stage] || 'Not available',status:a.status,shortlisted:a.shortlisted?'Yes':'No',history:a.history.at(-1)?.label || 'Submitted'}))}
        columns={[{key:'id',label:'Application',render:a=><Link className="text-link" to={`/student/applications/${a.id}`}>{a.id}</Link>},
          {key:'drive',label:'Drive'},{key:'stage',label:'Current stage'},{key:'status',label:'Status',render:a=><StatusBadge>{a.status}</StatusBadge>},{key:'shortlisted',label:'Shortlisted'},{key:'history',label:'Latest activity'}]}/>
    </Card><Card title="Recruiter activity">{state.recruiter.activity.length?state.recruiter.activity.map(a=><p key={a.id} className="border-b border-line py-2">{a.action} · {a.targetId} · {date(a.at,true)} IST</p>):'No recruiter actions yet.'}</Card>
  </Page>
   if(route==='interviews') return <Page title="Interview scheduling"><Card title="All scheduled student appointments" description="Recruiter-managed scheduling and conflicts; this institutional view is read-only. Time is shown in IST.">
    <DataTable caption="Interviews" rows={state.student.interviews.map(i=>({id:i.id,applicationId:i.applicationId,time:date(i.at,true),status:i.status,venue:i.venue}))}
      columns={[{key:'time',label:'Time (IST)'},{key:'applicationId',label:'Application'},{key:'status',label:'Status',render:i=><StatusBadge>{i.status}</StatusBadge>},{key:'venue',label:'Venue'}]}/></Card></Page>
   if(route==='offers') {
    const metrics=officerMetrics(state)
    return <Page title="Offer management">
      <BentoGrid><MetricCard className="lg:col-span-4" label="Offers issued" value={metrics.offers} note="All received offers, including decided"/><MetricCard className="lg:col-span-4" label="Unique recipients" value={metrics.uniqueRecipients} note="Distinct students"/><MetricCard className="lg:col-span-4" label="Students placed" value={metrics.placed} note="Students with accepted offers"/></BentoGrid>
      <Card title="Offer responses" description="Students decide their own offers; officers cannot accept or decline on their behalf."><DataTable caption="Offer responses" rows={state.student.offers.map(o=>({id:o.id,applicationId:o.applicationId,amount:lpa(o.fixed+o.variable),status:o.status}))}
        columns={[{key:'applicationId',label:'Application'},{key:'amount',label:'Annual compensation (LPA)'},{key:'status',label:'Student response',render:o=><StatusBadge>{o.status}</StatusBadge>}]}/></Card>
    </Page>
  }
  return null
}
