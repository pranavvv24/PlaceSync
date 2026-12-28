import { drives as seedDrives, now } from '../student/data'
import { policyCheck } from '../student/rules'

const fail = (state, message) => ({ state, result: { ok: false, message } })
const done = (state, message, entityId) => ({ state, result: { ok: true, message, entityId } })
const reason = value => typeof value === 'string' && value.trim().length >= 3
const integer = value => Number.isInteger(Number(value)) && Number(value) > 0 && value !== ''
const money = value => value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0
const nextId = (list, prefix) => `${prefix}-${list.length + 1}`
const entry = (state, role, category, title, path) => ({
  id: `event-${state[role].notifications.length + 1}`, category, title, path, read: false, at: now,
})
function record(state, role, action, targetId, from, to, why) {
  const history = state[role].activity || []
  return { ...state[role], activity: [{ id: nextId(history, 'activity'), actorId: role === 'recruiter' ? state.recruiter.recruiterId : 'officer-demo',
    actorRole: role, action, targetId, from, to, reason: why || '', at: now }, ...history] }
}
const assigned = (state, id) => state.recruiter.status === 'Active' &&
  state.recruiter.drives.find(d => d.id === id && d.companyId === state.recruiter.companyId && d.assigned !== false)
const appFor = (state, id) => state.student.applications.find(a => a.id === id && assigned(state, a.driveId))
const notification = (state, role, category, title, path) => ({
  ...state[role], notifications: [entry(state, role, category, title, path), ...state[role].notifications],
})
export function overlaps(a, b) {
  return Date.parse(a.at) < Date.parse(b.at) + b.duration * 60000 &&
    Date.parse(b.at) < Date.parse(a.at) + a.duration * 60000
}
export function recruiterMetrics(state) {
  const ids = new Set(state.recruiter.drives.filter(d => d.assigned !== false).map(d => d.id))
  const applications = state.student.applications.filter(a => ids.has(a.driveId))
  const offers = state.student.offers.filter(o => applications.some(a => a.id === o.applicationId))
  return { applications: applications.length, shortlisted: applications.filter(a => a.shortlisted).length,
    interviews: state.student.interviews.filter(i => i.status === 'Scheduled' && applications.some(a => a.id === i.applicationId)).length,
    offers: offers.length, accepted: offers.filter(o => o.status === 'Accepted').length,
    uniqueRecipients: new Set(offers.map(o => applications.find(a => a.id === o.applicationId)?.studentId)).size }
}
export function officerMetrics(state) {
  const offers = state.student.offers
  const accepted = offers.filter(o => o.status === 'Accepted')
  return { offers: offers.length, uniqueRecipients: new Set(offers.map(o => state.student.applications.find(a => a.id === o.applicationId)?.studentId)).size,
    placed: new Set(accepted.map(o => state.student.applications.find(a => a.id === o.applicationId)?.studentId)).size }
}
export function demoCommand(state, action) {
  const r = state.recruiter
  const drive = assigned(state, action.driveId)
  const app = appFor(state, action.applicationId)
  const updateDrive = change => ({ ...state, recruiter: { ...r, drives: r.drives.map(d => d.id === drive.id ? { ...d, ...change } : d) } })
  const updateApp = change => ({ ...state, student: { ...state.student, applications: state.student.applications.map(a => a.id === app.id
    ? { ...a, ...change, history: [...a.history, { at: now, label: change.historyLabel || change.status || 'Recruitment updated' }] } : a) } })
  switch (action.type) {
    case 'participation/request': {
      if (!action.institutionId || !reason(action.purpose)) return fail(state, 'Choose an institution and enter a recruitment purpose.')
      if (r.institutions.some(i => i.id === action.institutionId && ['Approved', 'Pending'].includes(i.status))) return fail(state, 'Participation already exists.')
      const relationship = { id: action.institutionId, name: action.name || 'Fictional partner institute', status: 'Pending', purpose: action.purpose.trim() }
      return done({ ...state, recruiter: { ...record(state, 'recruiter', action.type, relationship.id, '', 'Pending'), institutions: [...r.institutions.filter(i => i.id !== relationship.id), relationship] },
        officer: notification(state, 'officer', 'Participation', 'Institutional participation request', 'companies') }, 'Request submitted.', relationship.id)
    }
    case 'participation/approve':
    case 'participation/reject':
    case 'participation/requestChanges': {
      if (action.actor !== 'officer') return fail(state, 'Officer review is required.')
      const item = r.institutions.find(i => i.id === action.institutionId)
      if (item?.status !== 'Pending') return fail(state, 'Only pending requests can be reviewed.')
      if (action.type !== 'participation/approve' && !reason(action.reason)) return fail(state, 'Enter a review reason.')
      const status = { 'participation/approve': 'Approved', 'participation/reject': 'Rejected', 'participation/requestChanges': 'Changes requested' }[action.type]
      return done({ ...state, recruiter: { ...notification(state, 'recruiter', 'Participation', `Participation ${status.toLowerCase()}`, 'institutions'),
        institutions: r.institutions.map(i => i.id === item.id ? { ...i, status, reason: action.reason?.trim() || '' } : i) },
        officer: record(state, 'officer', action.type, item.id, 'Pending', status, action.reason) }, `Participation ${status.toLowerCase()}.`, item.id)
    }
    case 'drive/createDraft': {
      if (!reason(action.title)) return fail(state, 'Enter a job title.')
      const institutionId = action.institutionId || 'institution-lantern'
      if (!r.institutions.some(i => i.id === institutionId && i.status === 'Approved')) return fail(state, 'Institutional participation must be approved.')
      const id = nextId(r.drives, 'recruiter-drive')
      const item = { id, openingId: `opening-${id}`, companyId: r.companyId, institutionId, title: action.title.trim(), role: 'Software', location: 'Pune',
        annual: Number(action.annual) || 900000, type: 'Full time', opened: now, deadline: '2027-02-25T17:00:00+05:30',
        skills: [], rounds: ['Application submitted', 'Eligibility screening', 'Technical interview', 'Final decision', 'Offer received'],
        criteria: { version: `${id}-v1`, cgpa: 7.5, grade10: 60, grade12: 60, active: 0, past: 2, departments: ['Computer Science', 'Electronics'], years: [2027] },
        status: 'Draft', approval: 'Draft', assigned: true, version: 1 }
      return done({ ...state, recruiter: { ...record(state, 'recruiter', action.type, id, '', 'Draft'), drives: [...r.drives, item] } }, 'Draft created.', id)
    }
    case 'drive/submitForApproval': {
      if (!drive || !['Draft', 'Changes requested'].includes(drive.status)) return fail(state, 'Only assigned drafts can be submitted.')
      if (!r.institutions.some(i => i.id === drive.institutionId && i.status === 'Approved')) return fail(state, 'Institutional participation is not approved.')
      const next = updateDrive({ status: 'Pending approval', approval: 'Pending' })
      return done({ ...next, recruiter: record(next, 'recruiter', action.type, drive.id, drive.status, 'Pending approval'),
        officer: notification(next, 'officer', 'Drives', 'Placement drive awaits review', `drives/${drive.id}`) }, 'Submitted for review.', drive.id)
    }
    case 'drive/approve':
    case 'drive/reject':
    case 'drive/requestChanges':
    case 'drive/publish': {
      if (action.actor !== 'officer') return fail(state, 'Officer review is required.')
      if (!drive) return fail(state, 'Assigned drive not found.')
      if (action.type === 'drive/publish' ? drive.status !== 'Approved' : drive.status !== 'Pending approval') return fail(state, 'Invalid drive transition.')
      if (['drive/reject', 'drive/requestChanges'].includes(action.type) && !reason(action.reason)) return fail(state, 'Enter a review reason.')
      const status = { 'drive/approve': 'Approved', 'drive/reject': 'Rejected', 'drive/requestChanges': 'Changes requested', 'drive/publish': 'Published' }[action.type]
      const next = updateDrive({ status, approval: status === 'Published' ? 'Approved' : status, reviewReason: action.reason?.trim() || '' })
      const student = status === 'Published' ? { ...state.student,
        drives: state.student.drives.some(d => d.id === drive.id) ? state.student.drives.map(d => d.id === drive.id ? { ...drive, status } : d) :
          [...state.student.drives, { ...drive, status }],
        notifications: [entry(state, 'student', 'Drives', `New opportunity: ${drive.title}`, `drives/${drive.id}`), ...state.student.notifications] } : state.student
      return done({ ...next, student, recruiter: { ...notification(next, 'recruiter', 'Drives', `Drive ${status.toLowerCase()}`, `drives/${drive.id}`),
        drives: next.recruiter.drives }, officer: record(next, 'officer', action.type, drive.id, drive.status, status, action.reason) }, `Drive ${status.toLowerCase()}.`, drive.id)
    }
    case 'application/shortlist':
    case 'application/removeShortlist':
    case 'application/advance':
    case 'application/reject':
    case 'application/select': {
      if (!app || !drive || app.driveId !== drive.id || app.status !== 'Active') return fail(state, 'Active application on an assigned drive required.')
      if (action.type === 'application/reject' && !reason(action.reason)) return fail(state, 'Enter a rejection reason.')
      if (action.type === 'application/shortlist' && app.shortlisted) return fail(state, 'Already shortlisted.')
      if (action.type === 'application/removeShortlist' && !app.shortlisted) return fail(state, 'Not shortlisted.')
      if (action.type === 'application/advance' && app.stage >= (drive.rounds || seedDrives.find(d => d.id === drive.id)?.rounds || []).length - 2) return fail(state, 'No next stage is available.')
      const label = { 'application/shortlist':'Shortlisted', 'application/removeShortlist':'Removed from shortlist',
        'application/advance':'Advanced to next stage', 'application/reject':'Unsuccessful', 'application/select':'Selected' }[action.type]
      const change = { ...(action.type.includes('Shortlist') || action.type === 'application/shortlist' ? { shortlisted: action.type === 'application/shortlist' } : {}),
        ...(action.type === 'application/advance' ? { stage: app.stage + 1 } : {}),
        ...(action.type === 'application/reject' ? { status: 'Unsuccessful', reason: action.reason.trim() } : {}),
        ...(action.type === 'application/select' ? { selected: true } : {}) }
      const next = updateApp({ ...change, historyLabel: label })
      return done({ ...next, recruiter: record(next, 'recruiter', action.type, app.id, app.status, label, action.reason),
        student: { ...notification(next, 'student', 'Applications', `${drive.title}: ${label}`, `applications/${app.id}`), applications: next.student.applications } }, label, app.id)
    }
    case 'application/bulkAdvance': {
      const ids = [...new Set(action.applicationIds || [])]
      if (!ids.length) return fail(state, 'Select applications.')
      let next = state
      for (const id of ids) {
        const candidate = appFor(next, id)
        const outcome = demoCommand(next, { ...action, type:'application/advance', applicationId:id, driveId:candidate?.driveId })
        if (!outcome.result.ok) return fail(state, `Bulk action stopped: ${outcome.result.message}`)
        next = outcome.state
      }
      return done(next, `${ids.length} applications advanced.`)
    }
    case 'assessment/create': {
      if (!drive || drive.status !== 'Published') return fail(state, 'A published assigned drive is required.')
      const maximum = Number(action.maximum), passing = Number(action.passing)
      if (!reason(action.title) || !integer(maximum) || !money(action.passing) || passing > maximum) return fail(state, 'Enter title, positive maximum and passing mark in range.')
      const id = nextId(r.assessments, 'assessment')
      const item = { id, driveId: drive.id, title: action.title.trim(), maximum, passing, status:'Scheduled', at:action.at || now, applicationIds:[], attendance:{} }
      return done({ ...state, recruiter: { ...record(state, 'recruiter', action.type, id, '', 'Scheduled'), assessments:[...r.assessments,item] } }, 'Assessment scheduled.', id)
    }
    case 'assessment/assign':
    case 'assessment/attendance':
    case 'assessment/result':
    case 'assessment/complete': {
      const assessment = r.assessments.find(a => a.id === action.assessmentId && assigned(state, a.driveId))
      const candidate = appFor(state, action.applicationId)
      if (!assessment || (action.type !== 'assessment/complete' && (!candidate || candidate.driveId !== assessment.driveId || candidate.status !== 'Active'))) return fail(state, 'Assessment or assigned candidate unavailable.')
      if (action.type === 'assessment/complete' && assessment.status !== 'Scheduled') return fail(state, 'Assessment is not scheduled.')
      if (action.type !== 'assessment/complete' && assessment.status !== 'Scheduled') return fail(state, 'Completed assessment cannot be changed.')
      if (action.type === 'assessment/assign' && assessment.applicationIds.includes(candidate.id)) return fail(state, 'Already assigned.')
      if (['assessment/attendance', 'assessment/result'].includes(action.type) && !assessment.applicationIds.includes(candidate.id)) return fail(state, 'Assign the candidate first.')
      if (action.type === 'assessment/result' && (action.score == null || action.score === '' || !Number.isFinite(Number(action.score)) || Number(action.score) < 0 || Number(action.score) > assessment.maximum || r.assessmentResults.some(item => item.assessmentId === assessment.id && item.applicationId === candidate.id))) return fail(state, 'Enter a unique score within the assessment maximum.')
      const assessments = r.assessments.map(item => item.id !== assessment.id ? item : { ...item,
        ...(action.type === 'assessment/assign' ? { applicationIds:[...item.applicationIds,candidate.id] } : {}),
        ...(action.type === 'assessment/attendance' ? { attendance:{...item.attendance,[candidate.id]:!!action.present} } : {}),
        ...(action.type === 'assessment/complete' ? { status:'Completed' } : {}) })
      const result = action.type === 'assessment/result' ? { id: nextId(r.assessmentResults, 'result'), assessmentId:assessment.id, applicationId:candidate.id,
        score:Number(action.score), maximum:assessment.maximum, outcome:Number(action.score) >= assessment.passing ? 'Meets threshold' : 'Below threshold', at:now } : null
      const student = result ? { ...state.student,
        applications: state.student.applications.map(a => a.id === candidate.id ? { ...a,
          history:[...a.history,{at:now,label:`${assessment.title}: ${result.outcome} (${result.score}/${result.maximum})`}] } : a),
        notifications:[entry(state,'student','Applications',`${assessment.title} result available`,`applications/${candidate.id}`),...state.student.notifications] } : state.student
      return done({ ...state, student, recruiter: { ...record(state, 'recruiter', action.type, assessment.id, assessment.status, action.type), assessments,
        assessmentResults: result ? [...r.assessmentResults,result] : r.assessmentResults } }, `${action.type.split('/')[1]} recorded.`, assessment.id)
    }
    case 'interview/schedule':
    case 'interview/reschedule':
    case 'interview/cancel':
    case 'interview/complete': {
      const existing = state.student.interviews.find(i => i.id === action.interviewId)
      const candidate = appFor(state, action.applicationId || existing?.applicationId)
      if (!candidate || candidate.status !== 'Active') return fail(state, 'Active candidate on assigned drive required.')
      if (existing && existing.applicationId !== candidate.id) return fail(state, 'Interview does not belong to the assigned candidate.')
      if (action.type === 'interview/schedule' && action.interviewId) return fail(state, 'Schedule a new interview without an existing identifier.')
      if (action.type !== 'interview/schedule' && existing?.status !== 'Scheduled') return fail(state, 'Only scheduled interviews can change.')
      if (action.type === 'interview/cancel' && !reason(action.reason)) return fail(state, 'Enter a cancellation reason.')
      const at = action.at || existing?.at, duration = Number(action.duration || existing?.duration || 60)
      const interviewerId = action.interviewerId || existing?.interviewerId || r.recruiterId
      if (['interview/schedule','interview/reschedule'].includes(action.type)) {
        if (!Number.isFinite(Date.parse(at)) || Date.parse(at) <= Date.parse(now) || !integer(duration) || !reason(interviewerId)) return fail(state, 'Enter a future time, duration and interviewer.')
        const proposed = { at, duration }
        const conflict = state.student.interviews.some(i => i.id !== existing?.id && i.status === 'Scheduled' &&
          (i.applicationId === candidate.id || (i.interviewerId && i.interviewerId === interviewerId)) && overlaps(proposed, {at:i.at,duration:i.duration || 60}))
        if (conflict) return fail(state, 'Candidate or interviewer has an overlapping appointment.')
      }
      const id = existing?.id || nextId(state.student.interviews, 'iv-recruiter')
      const interview = existing ? { ...existing, ...(action.type === 'interview/reschedule' ? {at,duration,interviewerId,venue:action.venue || existing.venue} : {}),
        ...(action.type === 'interview/cancel' ? {status:'Cancelled',reason:action.reason.trim()} : {}),
        ...(action.type === 'interview/complete' ? {status:'Completed',attended:!!action.attended} : {}) }
        : {id,applicationId:candidate.id,round:Math.min(2,(assigned(state,candidate.driveId)?.rounds || seedDrives.find(d => d.id === candidate.driveId)?.rounds || []).length-1),at,duration,interviewerId,
          status:'Scheduled',mode:action.mode || 'Online',venue:action.venue || 'Recruiter video room',notes:'Scheduled in demonstration.'}
      const interviews = existing ? state.student.interviews.map(i => i.id === id ? interview : i) : [...state.student.interviews,interview]
      const next = { ...state, student:{...state.student,interviews} }
      return done({ ...next, recruiter: record(next,'recruiter',action.type,id,existing?.status || '',interview.status,action.reason),
        officer: notification(next,'officer','Interviews',`Interview ${action.type.split('/')[1]}`, 'interviews'),
        student: { ...notification(next,'student','Interviews',`Interview ${action.type.split('/')[1]}`, 'interviews'), interviews } }, `Interview ${action.type.split('/')[1]}.`, id)
    }
    case 'evaluation/save': {
      if (!app || app.status !== 'Active') return fail(state, 'Assigned active application required.')
      const scores = action.scores || {}
      if (!['technical','communication','problemSolving'].every(key => integer(scores[key]) && Number(scores[key]) <= 5)) return fail(state, 'All three rubric scores must be 1–5.')
      if (action.final && !reason(action.feedback)) return fail(state, 'Enter written feedback before submission.')
      const previous = r.evaluations.find(e => e.applicationId === app.id)
      if (previous?.status === 'Submitted') return fail(state, 'Submitted evaluations cannot be overwritten.')
      const evaluation = { id:previous?.id || nextId(r.evaluations,'evaluation'),applicationId:app.id,scores:{...scores},feedback:action.feedback || '',
        internalNotes:action.internalNotes || '',status:action.final?'Submitted':'Draft',at:now,
        history:[...(previous?.history||[]),{at:now,status:action.final?'Submitted':'Draft'}] }
      return done({ ...state,recruiter:{...record(state,'recruiter',action.type,app.id,previous?.status||'',evaluation.status),
        evaluations:[...r.evaluations.filter(e=>e.applicationId!==app.id),evaluation]} }, `Evaluation ${evaluation.status.toLowerCase()}.`, evaluation.id)
    }
    case 'offer/issue':
    case 'offer/withdraw': {
      if (action.type === 'offer/withdraw') {
        const offer = state.student.offers.find(o => o.id === action.offerId && appFor(state,o.applicationId))
        if (offer?.status !== 'Pending' || !reason(action.reason)) return fail(state, 'Pending offer and withdrawal reason required.')
        const offers = state.student.offers.map(o => o.id === offer.id ? {...o,status:'Withdrawn',withdrawalReason:action.reason.trim()} : o)
        const next = { ...state, student:{...state.student,offers} }
        return done({...next,recruiter:record(next,'recruiter',action.type,offer.id,'Pending','Withdrawn',action.reason),
          officer:notification(next,'officer','Offers','Recruiter withdrew an offer','offers'),
          student:{...notification(next,'student','Offers','Offer withdrawn','offers'),offers}},'Offer withdrawn.',offer.id)
      }
      if (!app || !drive || app.driveId !== drive.id || app.status !== 'Active' || !app.selected) return fail(state,'Final-selected active candidate on assigned drive required.')
      if (state.student.offers.some(o => o.applicationId === app.id)) return fail(state,'An offer already exists for this application.')
      if (!money(action.fixed) || Number(action.fixed) <= 0 || !money(action.variable)) return fail(state,'Enter positive fixed and nonnegative variable annual INR.')
      const annual = Number(action.fixed) + Number(action.variable)
      if (!policyCheck(state.officer?.policies?.find(p => p.id === state.officer.activePolicyId)?.mode || 'higher',
        state.student.offers.filter(o => o.status === 'Accepted').map(o => o.fixed+o.variable),{annual, dream: drive.dream}).pass) return fail(state,'Institutional offer policy blocks this compensation.')
      const id = nextId(state.student.offers,'offer-recruiter')
      const offer = {id,applicationId:app.id,status:'Pending',fixed:Number(action.fixed),variable:Number(action.variable),issuedAt:now,
        deadline:action.deadline || '2027-02-21T17:00:00+05:30',joins:action.joins || '2027-07-01T09:00:00+05:30'}
      if (Date.parse(offer.deadline) <= Date.parse(now) || Date.parse(offer.joins) <= Date.parse(offer.deadline)) return fail(state,'Use a future deadline and later joining date.')
      const offers = [...state.student.offers,offer]
      const next = {...state,student:{...state.student,offers}}
      return done({...next,recruiter:record(next,'recruiter',action.type,id,'','Pending'),
        officer:notification(next,'officer','Offers','New demonstration offer issued','offers'),
        student:{...notification(next,'student','Offers',`New offer: ${drive.title}`,'offers'),offers}},'Offer issued.',id)
    }
    case 'notification/read':
    case 'notification/readAll': {
      if (!['officer','recruiter'].includes(action.role)) return fail(state,'Invalid notification recipient.')
      if (action.type === 'notification/read' && !state[action.role].notifications.some(n => n.id === action.notificationId)) return fail(state,'Notification not found.')
      return done({ ...state,[action.role]:{...state[action.role],notifications:state[action.role].notifications.map(n =>
        action.type === 'notification/readAll' || n.id === action.notificationId ? {...n,read:true} : n)} },'Notifications updated.')
    }
    default: return fail(state,'Unsupported command.')
  }
}
export const recruiterCommand = demoCommand
