import { Link } from 'react-router-dom'
import { Card, MetricCard, BentoGrid, StatusBadge } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { useDemo } from '../../features/demo/context'
import { date, driveById, lpa } from '../../features/student/data'
import { officerMetrics } from '../../features/recruiter/commands'

function Page({title,children}) { return <div className="space-y-6"><header><p className="eyebrow mb-2">Institutional operations</p><h1>{title}</h1><p className="text-muted">Shared synthetic records; decisions and permissions require future server enforcement.</p></header>{children}</div> }
export default function OfficerOperations({route}) {
  const {state}=useDemo()
  const apps=state.student.applications
  const resolve = id => state.student.drives.find(d=>d.id===id) || driveById(id)
  if(route==='applications'||route==='recruitment') return <Page title={route==='applications'?'Applications':'Recruitment tracking'}>
    <Card title="Current student recruitment">
      <DataTable caption="Institutional applications" rows={apps.map(a=>({id:a.id,drive:resolve(a.driveId)?.title || a.driveId,stage:resolve(a.driveId)?.rounds?.[a.stage] || 'Not available',status:a.status,shortlisted:a.shortlisted?'Yes':'No',history:a.history.at(-1)?.label || 'Submitted'}))}
        columns={[{key:'id',label:'Application',render:a=><Link className="text-link" to={`/student/applications/${a.id}`}>{a.id}</Link>},
          {key:'drive',label:'Drive'},{key:'stage',label:'Current stage'},{key:'status',label:'Status'},{key:'shortlisted',label:'Shortlisted'},{key:'history',label:'Latest activity'}]}/>
    </Card><Card title="Recruiter activity">{state.recruiter.activity.length?state.recruiter.activity.map(a=><p key={a.id} className="border-b border-line py-2">{a.action} · {a.targetId} · {date(a.at,true)} IST</p>):'No recruiter actions yet.'}</Card>
  </Page>
  if(route==='interviews') return <Page title="Interview scheduling"><Card title="All scheduled student appointments">
    <DataTable caption="Interviews" rows={state.student.interviews.map(i=>({id:i.id,applicationId:i.applicationId,time:date(i.at,true),status:i.status,venue:i.venue}))}
      columns={['applicationId','time','status','venue'].map((key,index)=>({key,label:['Application','Time (IST)','Status','Venue'][index]}))}/></Card></Page>
  if(route==='offers'||route==='analytics') {
    const metrics=officerMetrics(state)
    return <Page title={route==='offers'?'Offer management':'Placement analytics'}>
      <BentoGrid><MetricCard label="Total offers" value={metrics.offers} note="All received offers, including decided"/><MetricCard label="Unique students with offers" value={metrics.uniqueRecipients} note="Distinct recipients"/><MetricCard label="Currently placed" value={metrics.placed} note="Students with accepted offers"/></BentoGrid>
      <Card title="Offer responses"><DataTable caption="Offer responses" rows={state.student.offers.map(o=>({id:o.id,applicationId:o.applicationId,amount:lpa(o.fixed+o.variable),status:o.status}))}
        columns={[{key:'applicationId',label:'Application'},{key:'amount',label:'Annual INR'},{key:'status',label:'Student response',render:o=><StatusBadge>{o.status}</StatusBadge>}]}/></Card>
    </Page>
  }
  return null
}
