import { academics, now, campusPolicy, roles } from '../student/data'
import { departments, importFields, previewStudentImport } from './import'
import { policies } from '../student/data'
import { overlaps } from '../recruiter/commands'

const fail = (state, message) => ({ state, result: { ok: false, message } })
const done = (state, message) => ({ state, result: { ok: true, message } })
const activity = (state, label) => [{ id: `officer-event-${state.officer.activity.length + 1}`, label, at: now }, ...state.officer.activity]
const notice = (list, category, title, path, id) => [{ id, category, title, path, read: false, at: now }, ...list]
const recordFor = (state, id) => state.officer.students.find(s => s.id === id && !s.archived)
const validNumber = (number, min, max, integer = false) => typeof number === 'number' && Number.isFinite(number) && number >= min && number <= max && (!integer || Number.isInteger(number))
const academicFields = ['department', 'year', 'degree', 'cgpa', 'grade10', 'grade12', 'active', 'past']
export const studentAcademics = record => record && Object.fromEntries([...academicFields, 'institution', 'registration', 'revision', 'verified'].map(key => [key, key === 'verified' ? record.verification === 'Verified' : record[key]]))

export function validAcademics(value) {
  return departments.includes(value.department) && validNumber(value.year, 2020, 2040, true) &&
    typeof value.degree === 'string' && !!value.degree.trim() && value.degree.length <= 60 &&
    validNumber(value.cgpa, 0, 10) && validNumber(value.grade10, 0, 100) &&
    validNumber(value.grade12, 0, 100) && validNumber(value.active, 0, 30, true) &&
    validNumber(value.past, 0, 30, true)
}

export function officerCommand(state, action) {
  if (action.actor !== 'officer') return fail(state, 'Only the officer demonstration role can make this decision.')
  const officer = state.officer
  if (action.type === 'officer/recruitment/advance' || action.type === 'officer/interview/schedule') {
    const app = state.student.applications.find(a => a.id === action.applicationId && a.status === 'Active')
    const drive = state.student.drives.find(d => d.id === app?.driveId && (!d.institutionId || d.institutionId === 'institution-lantern'))
    if (!app || !drive || !recordFor(state, app.studentId)) return fail(state, 'Active institution-linked student application required.')
    if (!action.reason?.trim()) return fail(state, 'Record a staff decision reason.')
    if (action.type === 'officer/recruitment/advance') {
      if (app.stage >= drive.rounds.length - 2) return fail(state, 'No further review stage is available.')
      const label = `Officer advanced to ${drive.rounds[app.stage + 1]}`
      return done({ ...state, student:{...state.student,
        applications:state.student.applications.map(a => a.id === app.id ? {...a,stage:a.stage+1,
          history:[...a.history,{at:now,label}]} : a),
        notifications:notice(state.student.notifications,'Applications',label,
          `applications/${app.id}`,`officer-stage-${app.id}-${app.stage+1}`) },
        officer:{...officer,activity:activity(state,`${label} · ${app.id}`)} },
      `${label}; existing decisions remain on record.`)
    }
    const at = action.at, duration = Number(action.duration)
    const interviewerId = action.interviewerId?.trim()
    if (!Number.isFinite(Date.parse(at)) || Date.parse(at) <= Date.parse(now) ||
        !validNumber(duration, 15, 480, true) || !interviewerId || interviewerId.length > 80)
      return fail(state, 'Use a future IST time, 15–480 minutes and a named interviewer.')
    if (state.student.interviews.some(i => i.status === 'Scheduled' &&
      (i.applicationId === app.id || i.interviewerId === interviewerId) &&
      overlaps({at,duration},{at:i.at,duration:i.duration || 60})))
      return fail(state, 'Candidate or interviewer has an overlapping appointment.')
    const id = `iv-officer-${state.student.interviews.filter(i => i.id.startsWith('iv-officer-')).length+1}`
    const appointment = {id,applicationId:app.id,round:Math.min(app.stage,drive.rounds.length-1),at,duration,
      interviewerId,status:'Scheduled',mode:'On campus',venue:'Fictional institution room',
      notes:action.reason.trim()}
    return done({ ...state, student:{...state.student,interviews:[...state.student.interviews,appointment],
      notifications:notice(state.student.notifications,'Interviews',`Institution interview scheduled for ${drive.title}`,
        'interviews',`officer-interview-${id}`) },
      officer:{...officer,activity:activity(state,`Interview ${id} scheduled for ${app.id}`)} },
    'Institution interview scheduled; prior appointments remain unchanged.')
  }
  if (action.type === 'officer/drive/save') {
    const previous = action.id ? state.student.drives.find(d => d.id === action.id) : null
    if (action.id && !previous) return fail(state, 'Drive not found in the published directory.')
    if (previous && previous.status && previous.status !== 'Published')
      return fail(state, 'Only published institutional drives can be revised.')
    const value = action.value || {}
    if (!officer.companies.some(c => c.id === value.companyId && c.status === 'Active') ||
        typeof value.title !== 'string' || value.title.trim().length < 3 || value.title.trim().length > 100 ||
        !Object.hasOwn(roles, value.role) || !value.location?.trim() || value.location.trim().length > 80 ||
        !validNumber(value.annual, 1, 1000000000) || !Number.isFinite(Date.parse(value.deadline)) ||
        Date.parse(value.deadline) <= Date.parse(now) || !validNumber(value.cgpa, 0, 10) ||
        !departments.includes(value.department) || !action.reason?.trim())
      return fail(state, 'Choose an active company and valid title, role, location, annual INR, future deadline, CGPA, department and reason.')
    if (previous && state.student.applications.some(a => a.driveId === previous.id) &&
      ['companyId', 'role'].some(key => value[key] !== previous[key]))
      return fail(state, 'Company and role cannot change after applications exist.')
    const id = previous?.id || `officer-drive-${state.student.drives.filter(d => d.id.startsWith('officer-drive-')).length + 1}`
    const version = (previous?.version || Number(previous?.criteria?.version?.match(/-v(\d+)$/)?.[1]) || 0) + 1
    const record = {
      ...(previous || {}), id, openingId: previous?.openingId || `opening-${id}`,
      institutionId:'institution-lantern', companyId:value.companyId, title:value.title.trim(), role:value.role,
      location:value.location.trim(), annual:value.annual, type:previous?.type || 'Full time',
      opened:previous?.opened || now, deadline:value.deadline,
      description:previous?.description || 'Fictional institution-approved opportunity. Review the listed terms.',
      skills:previous?.skills || roles[value.role], rounds:previous?.rounds ||
        ['Application submitted', 'Eligibility screening', 'Technical interview', 'Final decision', 'Offer received'],
      criteria:{ ...(previous?.criteria || {grade10:60,grade12:60,active:0,past:2,years:[2027]}),
        version:`${id}-v${version}`, cgpa:value.cgpa, departments:[value.department] },
      status:'Published', approval:'Approved', version,
      revisions:[...(previous?.revisions || []), {version,at:now,reason:action.reason.trim(),
        criteriaVersion:`${id}-v${version}`}],
    }
    const student = { ...state.student, drives:previous ?
      state.student.drives.map(d => d.id === id ? record : d) : [...state.student.drives, record],
      notifications:notice(state.student.notifications,'Drives',`${previous ? 'Updated' : 'New'} opportunity: ${record.title}`,
        `drives/${id}`,`officer-drive-${id}-v${version}`) }
    const recruiter = record.companyId === state.recruiter.companyId ?
      { ...state.recruiter, drives:state.recruiter.drives.some(d => d.id === id) ?
        state.recruiter.drives.map(d => d.id === id ? {...record,assigned:true} : d) :
        [...state.recruiter.drives,{...record,assigned:true}],
        notifications:notice(state.recruiter.notifications,'Drives',
          `${previous ? 'Updated' : 'New'} institutional opportunity: ${record.title}`,'drives',
          `officer-drive-${id}-v${version}`) } :
      { ...state.recruiter, drives:state.recruiter.drives.filter(d => d.id !== id) }
    return done({ ...state, student, recruiter,
      officer:{ ...officer, activity:activity(state,`${previous ? 'Updated' : 'Published'} staff drive ${id} · version ${version}`) } },
      `Drive ${previous ? 'updated' : 'published'} as version ${version}. Prior applications keep their recorded criteria version.`)
  }
  if (action.type === 'officer/import') {
    const rows = action.rows
    if (!Array.isArray(rows) || !rows.length || rows.length > 500 || rows.some(row => !row || row.errors?.length || !row.value || !importFields.every(key => Object.hasOwn(row.value, key))))
      return fail(state, 'Confirm a nonempty validated CSV preview.')
    const parsed = { headers: importFields, rows: rows.map(row => importFields.map(field => String(row.value[field]))) }
    let preview
    try { preview = previewStudentImport(parsed, Object.fromEntries(importFields.map((key, index) => [key, index])), officer.students) }
    catch { return fail(state, 'Import mapping or records are invalid.') }
    if (preview.some(row => row.errors.length)) return fail(state, 'Import conflicts with current records; review the CSV again.')
    const additions = preview.map(({ value }) => ({ ...value, id: `import-${value.registration.toLowerCase()}`, institution: academics.institution,
      verification: 'Pending', revision: 'academic-r1', archived: false, history: [{ label: 'Imported · awaiting verification', at: now }] }))
    return done({ ...state, officer: { ...officer, students: [...officer.students, ...additions],
      activity: activity(state, `Imported ${additions.length} student records for verification`) } }, `${additions.length} student records imported; verification pending.`)
  }
  if (['officer/academic/update', 'officer/academic/verify', 'officer/academic/correction'].includes(action.type)) {
    const target = recordFor(state, action.id)
    if (!target) return fail(state, 'Student record not found.')
    let next
    if (action.type === 'officer/academic/update') {
      const value = Object.fromEntries(academicFields.map(key => [key, action.value?.[key]]))
      if (!validAcademics(value) || !action.reason?.trim()) return fail(state, 'Valid academic values and an update reason are required.')
      if (academicFields.every(key => value[key] === target[key])) return fail(state, 'No academic fields changed.')
      next = { ...target, ...value, verification: 'Pending', revision: `academic-r${Number(target.revision?.match(/\d+$/)?.[0] || 0) + 1}` }
    } else if (action.type === 'officer/academic/correction') {
      if (target.verification === 'Correction required' || !action.reason?.trim()) return fail(state, 'A new correction request needs a reason.')
      next = { ...target, verification: 'Correction required', correctionReason: action.reason.trim() }
    } else {
      if (target.verification === 'Verified') return fail(state, 'Academic revision is already verified.')
      if (target.verification === 'Correction required') return fail(state, 'Review and correct the record before verification.')
      next = { ...target, verification: 'Verified', correctionReason: '' }
    }
    const label = action.type === 'officer/academic/update' ? `Academic revision updated for ${target.name}` :
      action.type === 'officer/academic/verify' ? `Academic record verified for ${target.name}` : `Correction requested for ${target.name}`
    next.history = [{ at: now, label, reason: action.reason?.trim() || '' }, ...(target.history || [])]
    let student = state.student
    if (target.id === 'lantern-demo-student')
      student = { ...student, notifications: notice(student.notifications, 'Verification', label, 'profile',
        `academic-${next.history.length}-${action.type}`) }
    return done({ ...state, student, officer: { ...officer,
      students: officer.students.map(item => item.id === target.id ? next : item), activity: activity(state, label) } }, label)
  }
  if (action.type === 'officer/policy/draft') {
    const id = action.id
    const existing = officer.policies.find(p => p.id === id)
    if (existing && existing.status !== 'Draft') return fail(state, 'Activated policies are immutable; create a new draft.')
    const mode = action.value?.mode
    if (!Object.hasOwn(policies, mode) || !action.value?.title?.trim() || action.value.title.trim().length > 100)
      return fail(state, 'Policy title and a valid rule preset are required.')
    if (mode === 'dream' && !action.value.exceptionReason?.trim()) return fail(state, 'A dream exception needs an explanation.')
    if (mode !== 'dream' && action.value.exceptionReason?.trim()) return fail(state, 'An exception cannot conflict with a non-dream preset.')
    const record = { id: existing?.id || `policy-${officer.policies.length + 1}`, version: existing?.version || officer.policies.length + 1,
      title: action.value.title.trim(), mode, exceptionReason: action.value.exceptionReason?.trim() || '', status: 'Draft', at: now }
    return done({ ...state, officer: { ...officer, policies: existing ?
      officer.policies.map(p => p.id === id ? record : p) : [...officer.policies, record],
      activity: activity(state, `Policy draft ${record.version} saved`) } }, 'Policy draft saved; active rules unchanged.')
  }
  if (action.type === 'officer/policy/activate') {
    const draft = officer.policies.find(p => p.id === action.id && p.status === 'Draft')
    if (!draft) return fail(state, 'A valid draft is required for activation.')
    return done({ ...state, officer: { ...officer, activePolicyId: draft.id,
      policies: officer.policies.map(p => p.id === draft.id ? { ...p, status: 'Active', activatedAt: now } :
        p.status === 'Active' ? { ...p, status: 'Superseded' } : p),
      activity: activity(state, `Policy ${draft.version} activated`) },
      student: { ...state.student, notifications: notice(state.student.notifications, 'Offers',
        'Synthetic placement policy updated', 'policy-simulator', `policy-${draft.id}`) } }, 'Policy activated for future decisions; past outcomes remain on record.')
  }
  if (action.type === 'officer/announcement/draft') {
    const { title, content, audience } = action.value || {}
    const existing = officer.announcements.find(a => a.id === action.id)
    if (existing?.status === 'Published') return fail(state, 'Published announcements cannot be edited.')
    if (!title?.trim() || title.trim().length > 120 || !content?.trim() || content.trim().length > 2000)
      return fail(state, 'Title (1–120) and content (1–2000) are required.')
    if (!['Students', 'Recruiters', 'Both'].includes(audience)) return fail(state, 'Choose a valid audience.')
    const record = { id: existing?.id || `announcement-${officer.announcements.length + 1}`,
      title: title.trim(), content: content.trim(), audience, status: 'Draft' }
    return done({ ...state, officer: { ...officer, announcements: existing ?
      officer.announcements.map(a => a.id === record.id ? record : a) : [...officer.announcements, record],
      activity: activity(state, `Announcement draft saved: ${record.title}`) } }, 'Announcement saved as a draft; no notices delivered.')
  }
  if (action.type === 'officer/announcement/publish') {
    const item = officer.announcements.find(a => a.id === action.id)
    if (!item || item.status !== 'Draft') return fail(state, 'Only an unpublished announcement draft can be delivered.')
    const student = ['Students', 'Both'].includes(item.audience) ?
      { ...state.student, notifications: notice(state.student.notifications, 'Announcements', item.title, 'notifications', `announcement-${item.id}`)
        .map(n => n.id === `announcement-${item.id}` ? { ...n, content: item.content } : n) } : state.student
    const recruiter = ['Recruiters', 'Both'].includes(item.audience) && state.recruiter.status === 'Active' &&
      state.recruiter.institutions.some(i => i.status === 'Approved') ?
      { ...state.recruiter, notifications: notice(state.recruiter.notifications, 'Announcements', item.title, 'notifications', `announcement-${item.id}`)
        .map(n => n.id === `announcement-${item.id}` ? { ...n, content: item.content } : n) } : state.recruiter
    return done({ ...state, student, recruiter, officer: { ...officer, announcements: officer.announcements.map(a =>
      a.id === item.id ? { ...a, status: 'Published', publishedAt: now } : a),
      activity: activity(state, `Announcement published: ${item.title} (${item.audience})`) } }, 'Announcement published to the selected demo audience.')
  }
  return fail(state, 'Unsupported officer command.')
}

export const initialPolicy = { id: 'policy-1', version: 1, title: 'Fictional campus compensation upgrade',
  mode: campusPolicy, status: 'Active', activatedAt: now, exceptionReason: '' }
