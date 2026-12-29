import { safeSpreadsheetValue } from '../recruiter/reports'
import { date } from '../student/data'

const definitions = {
  students: [['registration', 'Registration'], ['name', 'Student'], ['department', 'Department'],
    ['year', 'Graduation year'], ['cgpa', 'CGPA'], ['verification', 'Verification']],
  applications: [['application', 'Application'], ['student', 'Student'], ['department', 'Department'],
    ['drive', 'Drive'], ['status', 'Status'], ['stage', 'Stage']],
  interviews: [['interview', 'Interview'], ['application', 'Application'], ['department', 'Department'],
    ['start', 'Start (IST)'], ['status', 'Status'], ['venue', 'Venue']],
  offers: [['offer', 'Offer'], ['application', 'Application'], ['department', 'Department'],
    ['annual', 'Annual INR'], ['status', 'Student response']],
}
export const officerReportTypes = {
  students:'Student records', applications:'Applications', interviews:'Interview schedules', offers:'Offer outcomes',
}
export function officerReport(state, { type = 'students', department = '' } = {}) {
  const columns = definitions[type]?.map(([id,label]) => ({ id,label })) || []
  if (!columns.length) return { columns:[], rows:[], error:'Invalid report type.' }
  const students = state.officer.students.filter(s => !s.archived)
  const studentFor = id => students.find(s => s.id === id)
  const apps = state.student.applications
  const appFor = id => apps.find(a => a.id === id)
  const driveFor = id => state.student.drives.find(d => d.id === id)
  let rows
  if (type === 'students') rows = students.map(s => ({
    id:s.id, registration:s.registration, name:s.name, department:s.department,
    year:s.year, cgpa:s.cgpa, verification:s.verification,
  }))
  if (type === 'applications') rows = apps.map(a => ({
    id:a.id, application:a.id, student:studentFor(a.studentId)?.name || 'Unlinked student',
    department:studentFor(a.studentId)?.department || 'Unknown',
    drive:driveFor(a.driveId)?.title || 'Unavailable', status:a.status,
    stage:driveFor(a.driveId)?.rounds?.[a.stage] || 'Unavailable',
  }))
  if (type === 'interviews') rows = state.student.interviews.map(i => ({
    id:i.id, interview:i.id, application:i.applicationId,
    department:studentFor(appFor(i.applicationId)?.studentId)?.department || 'Unknown',
    start:date(i.at, true), status:i.status, venue:i.venue,
  }))
  if (type === 'offers') rows = state.student.offers.map(o => ({
    id:o.id, offer:o.id, application:o.applicationId,
    department:studentFor(appFor(o.applicationId)?.studentId)?.department || 'Unknown',
    annual:o.fixed + o.variable, status:o.status,
  }))
  return { columns, rows:rows.filter(r => !department || r.department === department)
    .map(row => ({ id:row.id, ...Object.fromEntries(columns.map(column => [column.id,safeSpreadsheetValue(row[column.id])])) })), error:'' }
}
export function officerReportCsv(columns, rows) {
  if (!columns.length || columns.some(column => !Object.values(definitions).some(list =>
    list.some(([id]) => id === column.id)))) throw new Error('Invalid report columns.')
  const quote = value => `"${String(safeSpreadsheetValue(value)).replaceAll('"','""')}"`
  return '\uFEFF' + [columns.map(column => quote(column.label)).join(','),
    ...rows.map(row => columns.map(column => quote(row[column.id])).join(','))].join('\r\n') + '\r\n'
}
