import { date, drives as seedDrives } from '../student/data'

export const reportTypes = {
  applicants: 'Applicants',
  shortlists: 'Shortlisted candidates',
  pipeline: 'Recruitment pipeline',
  assessments: 'Assessment results',
  interviews: 'Interview schedules',
  offers: 'Offers',
  institutions: 'Institution-wise recruitment',
}

const definitions = {
  applicants: [['application','Application'],['drive','Drive'],['institution','Institution'],['stage','Current stage'],['status','Status'],['applied','Applied (IST)']],
  shortlists: [['application','Application'],['drive','Drive'],['institution','Institution'],['stage','Current stage'],['status','Status']],
  pipeline: [['application','Application'],['drive','Drive'],['stage','Current stage'],['shortlisted','Shortlisted'],['selected','Final selection'],['status','Status']],
  assessments: [['application','Application'],['drive','Drive'],['assessment','Assessment'],['score','Score'],['maximum','Maximum'],['outcome','Threshold result'],['attendance','Attendance'],['status','Assessment status']],
  interviews: [['application','Application'],['drive','Drive'],['starts','Start (IST)'],['duration','Minutes'],['interviewer','Interviewer'],['venue','Venue'],['status','Status']],
  offers: [['application','Application'],['drive','Drive'],['fixed','Fixed annual INR'],['variable','Variable annual INR'],['total','Total annual INR'],['deadline','Reply by (IST)'],['status','Response']],
  institutions: [['institution','Institution'],['drive','Drive'],['lifecycle','Drive status'],['applications','Applications'],['shortlisted','Shortlisted'],['offers','Offers']],
}

export const reportColumns = type => (definitions[type] || []).map(([id,label])=>({id,label}))
export function safeSpreadsheetValue(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : ''
  const text = String(value ?? '')
  // Spreadsheet parsers may ignore leading control characters before formula markers.
  // eslint-disable-next-line no-control-regex
  return /^[\s\u0000-\u001f\u007f-\u009f]*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text) ? `'${text}` : text
}
export function serializeCsv(columns, rows) {
  if (!columns.length || columns.some(column => !reportColumnsForExport.includes(column.id))) throw new Error('Select valid report columns.')
  const quote = value => `"${String(safeSpreadsheetValue(value)).replaceAll('"','""')}"`
  return '\uFEFF' + [columns.map(column=>quote(column.label)).join(','),
    ...rows.map(row=>columns.map(column=>quote(row[column.id])).join(','))].join('\r\n') + '\r\n'
}
const reportColumnsForExport = [...new Set(Object.values(definitions).flatMap(fields=>fields.map(([id])=>id)))]
export function recruiterReportScope(state) {
  const recruiter=state.recruiter
  const drives=recruiter.status==='Active' ? recruiter.drives.filter(d=>d.companyId===recruiter.companyId && d.assigned!==false) : []
  const ids=new Set(drives.map(d=>d.id))
  const applications=state.student.applications.filter(a=>ids.has(a.driveId))
  const applicationIds=new Set(applications.map(a=>a.id))
  return { recruiter:{...recruiter,drives}, drives, applications,
    departments:state.student.departments || Object.fromEntries(applications.map(a=>[a.studentId,
      state.officer?.students.find(s=>s.id===a.studentId)?.department || 'Unknown'])),
    assessments:recruiter.assessments.filter(a=>ids.has(a.driveId)),
    assessmentResults:recruiter.assessmentResults.filter(r=>applicationIds.has(r.applicationId)),
    interviews:state.student.interviews.filter(i=>applicationIds.has(i.applicationId)),
    offers:state.student.offers.filter(o=>applicationIds.has(o.applicationId)) }
}
const reportDay = value => {
  const instant = Date.parse(value)
  return Number.isFinite(instant) ? new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(instant) : ''
}
export function buildRecruiterReport(state, { type='applicants', driveId='', institutionId='', department='', from='', to='', status='', columnIds }={}) {
  const scoped=recruiterReportScope(state)
  const columns=reportColumns(type).filter(c=>columnIds===undefined || columnIds.includes(c.id))
  if (!reportColumns(type).length) return {columns:[],rows:[],error:'Select a valid report type.'}
  if (!columns.length) return {columns:[],rows:[],error:'Select at least one column.'}
  if (from && to && from > to) return {columns,rows:[],error:'Start date must not be after end date.'}
  const available=scoped.drives.filter(d=>(!driveId || d.id===driveId) && (!institutionId || d.institutionId===institutionId))
  const driveIds=new Set(available.map(d=>d.id))
  const apps=scoped.applications.filter(a=>driveIds.has(a.driveId) && (!department || scoped.departments[a.studentId]===department))
  const appIds=new Set(apps.map(a=>a.id))
  const driveFor=id=>scoped.drives.find(d=>d.id===id) || seedDrives.find(d=>d.id===id)
  const base=a=>({application:a.id,drive:driveFor(a.driveId)?.title || 'Unavailable',
    institution:scoped.recruiter.institutions.find(i=>i.id===driveFor(a.driveId)?.institutionId)?.name || 'Lantern Vale Institute',
    stage:driveFor(a.driveId)?.rounds?.[a.stage] || 'Unavailable',status:a.status,applied:date(a.at,true),
    shortlisted:a.shortlisted?'Yes':'No',selected:a.selected?'Yes':'No',_at:a.at})
  let rows=[]
  if(type==='applicants'||type==='shortlists'||type==='pipeline') rows=apps.filter(a=>type!=='shortlists'||a.shortlisted).map(base)
  if(type==='assessments') rows=scoped.assessmentResults.filter(r=>appIds.has(r.applicationId)).map(r=>{
    const a=apps.find(item=>item.id===r.applicationId)
    const assessment=scoped.assessments.find(item=>item.id===r.assessmentId && item.driveId===a?.driveId)
    return assessment && {application:a.id,drive:driveFor(a.driveId)?.title || 'Unavailable',assessment:assessment.title,
      score:r.score,maximum:assessment.maximum,outcome:r.outcome,attendance:assessment.attendance[a.id]?'Present':'Not recorded',
      status:assessment.status,_at:r.at || assessment.at}
  }).filter(Boolean)
  if(type==='interviews') rows=scoped.interviews.filter(i=>appIds.has(i.applicationId)).map(i=>{
    const a=apps.find(item=>item.id===i.applicationId)
    return {application:a.id,drive:driveFor(a.driveId)?.title || 'Unavailable',starts:date(i.at,true),
      duration:i.duration || 60,interviewer:i.interviewerId || 'Not recorded',venue:i.venue,status:i.status,_at:i.at}
  })
  if(type==='offers') rows=scoped.offers.filter(o=>appIds.has(o.applicationId)).map(o=>{
    const a=apps.find(item=>item.id===o.applicationId)
    return {application:a.id,drive:driveFor(a.driveId)?.title || 'Unavailable',fixed:o.fixed,variable:o.variable,
      total:o.fixed+o.variable,deadline:date(o.deadline,true),status:o.status,
      _at:o.issuedAt || a.history.findLast(h=>h.label==='Offer received')?.at || a.at}
  })
  if(type==='institutions') rows=available.map(d=>{
    const related=apps.filter(a=>a.driveId===d.id)
    return {institution:scoped.recruiter.institutions.find(i=>i.id===d.institutionId)?.name || 'Lantern Vale Institute',
      drive:d.title,lifecycle:d.status,applications:related.length,shortlisted:related.filter(a=>a.shortlisted).length,
      offers:scoped.offers.filter(o=>related.some(a=>a.id===o.applicationId)).length,_at:d.opened}
  }).filter(row=>!department || row.applications)
  if(status) rows=rows.filter(row=>row.status===status || row.lifecycle===status)
  if(from) rows=rows.filter(row=>reportDay(row._at)>=from)
  if(to) rows=rows.filter(row=>reportDay(row._at)<=to)
  return { columns, rows: rows.map((row,index)=>({...Object.fromEntries(columns.map(c=>[c.id,safeSpreadsheetValue(row[c.id])])),id:`report-${index+1}`})), error:'' }
}
