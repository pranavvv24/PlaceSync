import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card, EmptyState } from '../../components/ui/Display'
import { DataTable } from '../../components/ui/DataTable'
import { Checkbox, FormField, Input, Select } from '../../components/ui/Forms'
import { useRecruiter } from '../../features/recruiter/context'
import { buildRecruiterReport, reportColumns, reportTypes, serializeCsv } from '../../features/recruiter/reports'
import WorkspacePage from '../../components/shared/WorkspacePage'
import './recruiter-print.css'

export default function RecruiterReports() {
  const { state, drives }=useRecruiter()
  const [type,setType]=useState('applicants'), [driveId,setDriveId]=useState(''), [institutionId,setInstitutionId]=useState('')
  const [department,setDepartment]=useState(''), [from,setFrom]=useState(''), [to,setTo]=useState(''), [status,setStatus]=useState('')
  const [columns,setColumns]=useState(null)
  const [message,setMessage]=useState('')
  const [showOptions,setShowOptions]=useState(false)
  const available=reportColumns(type)
  const selected=columns ?? available.map(c=>c.id)
  const report=buildRecruiterReport(state,{type,driveId,institutionId,department,from,to,status,columnIds:selected})
  const institutions=recruiterInstitutions(drives,state.recruiter.institutions)
  const departments=[...new Set(Object.values(state.student.departments))].sort()
  function download() {
    if (!report.rows.length || !selected.length) return
    const blob=new Blob([serializeCsv(report.columns,report.rows)],{type:'text/csv;charset=utf-8'})
    const url=URL.createObjectURL(blob), a=document.createElement('a')
    a.href=url;a.download=`placesync-${type}-demo.csv`;document.body.append(a);a.click();a.remove()
    window.setTimeout(()=>URL.revokeObjectURL(url),0)
    setMessage(`${report.rows.length} demonstration rows exported.`)
  }
   return <WorkspacePage title="Recruiter reports" context="Recruiter operations" intro="Company-scoped, fictional data. The preview, print view and CSV share one report model.">
     <Card title="Configure report" className="report-controls" description={`${report.rows.length} ${report.rows.length===1?'record':'records'} in ${reportTypes[type]} · ${selected.length} of ${available.length} columns selected.`}>
       <div className="grid gap-4 sm:grid-cols-2">
       <FormField label="Report type">{props=><Select {...props} value={type} onChange={e=>{setType(e.target.value);setColumns(null);setStatus('')}}>{Object.entries(reportTypes).map(([key,label])=><option key={key} value={key}>{label}</option>)}</Select>}</FormField>
       <div className="flex items-end"><Button variant="outline" aria-expanded={showOptions} aria-controls="recruiter-report-options" className="w-full lg:hidden" onClick={()=>setShowOptions(!showOptions)}>{showOptions?'Hide filters and columns':'Show filters and columns'}</Button></div></div>
       <div id="recruiter-report-options" className={showOptions?'mt-4 space-y-4':'mt-4 hidden space-y-4 lg:block'}><div className="grid gap-4 sm:grid-cols-3">
       <FormField label="Institution">{props=><Select {...props} value={institutionId} onChange={e=>{setInstitutionId(e.target.value);setDriveId('')}}><option value="">All institutions</option>{institutions.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</Select>}</FormField>
      <FormField label="Assigned drive">{props=><Select {...props} value={driveId} onChange={e=>setDriveId(e.target.value)}><option value="">All assigned drives</option>{drives.filter(d=>!institutionId||d.institutionId===institutionId).map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</Select>}</FormField>
      <FormField label="Department">{props=><Select {...props} value={department} onChange={e=>setDepartment(e.target.value)}><option value="">All departments</option>{departments.map(name=><option key={name}>{name}</option>)}</Select>}</FormField>
      <FormField label="Status">{props=><Select {...props} value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['Active','Offered','Unsuccessful','Withdrawn','Pending','Accepted','Declined','Scheduled','Completed','Cancelled','Published','Draft'].map(s=><option key={s}>{s}</option>)}</Select>}</FormField>
      <FormField label="From date (IST)">{props=><Input {...props} type="date" value={from} onChange={e=>setFrom(e.target.value)}/>}</FormField>
      <FormField label="To date (IST)">{props=><Input {...props} type="date" value={to} onChange={e=>setTo(e.target.value)}/>}</FormField>
    </div><fieldset><legend className="font-medium">Columns</legend><div className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">{available.map(c=><Checkbox key={c.id} label={c.label} checked={selected.includes(c.id)} onChange={e=>setColumns(e.target.checked?[...selected,c.id]:selected.filter(id=>id!==c.id))}/>)}</div></fieldset></div>
       <div className="mt-4 flex flex-wrap gap-2"><Button disabled={!report.rows.length||!selected.length} onClick={download}>Download CSV</Button>
         <Button variant="outline" disabled={!report.rows.length} onClick={()=>window.print()}>Print preview</Button></div>
      {report.error&&<p role="alert">{report.error}</p>}{message&&<p role="status">{message}</p>}
    </Card>
     <Card title={`Report preview · ${report.rows.length} ${report.rows.length===1?'record':'records'}`} className="report-print">
      {report.rows.length&&report.columns.length?<DataTable caption={`${reportTypes[type]} synthetic report`} rows={report.rows} columns={report.columns.map(c=>({key:c.id,label:c.label}))}/>:
        <EmptyState title="No matching records" description="Try a different drive, status or report type."/>}
    </Card>
   </WorkspacePage>
}

function recruiterInstitutions(drives,relationships) {
  return [...new Set(drives.map(d=>d.institutionId).filter(Boolean))].map(id=>({
    id,name:relationships.find(i=>i.id===id)?.name || 'Unknown institution',
  }))
}
