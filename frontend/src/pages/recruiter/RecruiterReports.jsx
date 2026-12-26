import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { Checkbox, FormField, Select } from '../../components/ui/Forms'
import { useRecruiter } from '../../features/recruiter/context'
import { buildRecruiterReport, reportColumns, reportTypes, serializeCsv } from '../../features/recruiter/reports'
import './recruiter-print.css'

export default function RecruiterReports() {
  const { state, drives }=useRecruiter()
  const [type,setType]=useState('applicants'), [driveId,setDriveId]=useState(''), [status,setStatus]=useState('')
  const [columns,setColumns]=useState(null)
  const [message,setMessage]=useState('')
  const available=reportColumns(type)
  const selected=columns ?? available.map(c=>c.id)
  const report=buildRecruiterReport(state,{type,driveId,status,columnIds:selected})
  function download() {
    if (!report.rows.length || !selected.length) return
    const blob=new Blob([serializeCsv(report.columns,report.rows)],{type:'text/csv;charset=utf-8'})
    const url=URL.createObjectURL(blob), a=document.createElement('a')
    a.href=url;a.download=`placesync-${type}-demo.csv`;document.body.append(a);a.click();a.remove()
    window.setTimeout(()=>URL.revokeObjectURL(url),0)
    setMessage(`${report.rows.length} demonstration rows exported.`)
  }
  return <div className="space-y-6"><header><p className="eyebrow mb-2">Recruiter operations</p><h1>Recruiter reports</h1>
    <p className="mt-2 text-muted">Company-scoped, fictional data. The preview, print view and CSV share one report model.</p></header>
    <Card title="Configure report" className="report-controls"><div className="grid gap-4 sm:grid-cols-3">
      <FormField label="Report type">{props=><Select {...props} value={type} onChange={e=>{setType(e.target.value);setColumns(null);setStatus('')}}>{Object.entries(reportTypes).map(([key,label])=><option key={key} value={key}>{label}</option>)}</Select>}</FormField>
      <FormField label="Assigned drive">{props=><Select {...props} value={driveId} onChange={e=>setDriveId(e.target.value)}><option value="">All assigned drives</option>{drives.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</Select>}</FormField>
      <FormField label="Status">{props=><Select {...props} value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['Active','Offered','Unsuccessful','Withdrawn','Pending','Accepted','Declined','Scheduled','Completed','Cancelled','Published','Draft'].map(s=><option key={s}>{s}</option>)}</Select>}</FormField>
    </div><fieldset className="mt-4"><legend className="font-medium">Columns</legend><div className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">{available.map(c=><Checkbox key={c.id} label={c.label} checked={selected.includes(c.id)} onChange={e=>setColumns(e.target.checked?[...selected,c.id]:selected.filter(id=>id!==c.id))}/>)}</div></fieldset>
      <div className="mt-4 flex gap-2"><Button disabled={!report.rows.length||!selected.length} onClick={download}>Download CSV</Button>
        <Button variant="outline" disabled={!report.rows.length} onClick={()=>window.print()}>Print preview</Button></div>
      {report.error&&<p role="alert">{report.error}</p>}{message&&<p role="status">{message}</p>}
    </Card>
    <Card title={`Report preview · ${report.rows.length} rows`} className="report-print">
      {report.rows.length&&report.columns.length?<DataTable caption={`${reportTypes[type]} synthetic report`} rows={report.rows} columns={report.columns.map(c=>({key:c.id,label:c.label}))}/>:
        <EmptyState title="No matching records" description="Try a different drive, status or report type."/>}
    </Card>
  </div>
}
