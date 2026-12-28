import { expect, test } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { demoCommand, officerMetrics, overlaps, recruiterMetrics } from '../src/features/recruiter/commands'
import { studentReducer } from '../src/features/student/state'

const send = (state, command) => {
  const result = demoCommand(state, command)
  expect(result.result.ok, result.result.message).toBe(true)
  return result.state
}
test('officer controls participation and publishing; student visibility changes only at publication', () => {
  let state = createDemoState()
  state = send(state,{type:'participation/request',institutionId:'institution-new',name:'Fictional North Campus',purpose:'Recruitment demonstration'})
  expect(demoCommand(state,{type:'participation/approve',institutionId:'institution-new'}).result.ok).toBe(false)
  state = send(state,{type:'participation/approve',institutionId:'institution-new',actor:'officer'})
  state = send(state,{type:'drive/createDraft',title:'Demo analyst',institutionId:'institution-new',annual:950000})
  const id = state.recruiter.drives.at(-1).id
  expect(state.student.drives.some(d=>d.id===id)).toBe(false)
  state = send(state,{type:'drive/submitForApproval',driveId:id})
  expect(demoCommand(state,{type:'drive/publish',driveId:id,actor:'officer'}).result.ok).toBe(false)
  state = send(state,{type:'drive/approve',driveId:id,actor:'officer'})
  state = send(state,{type:'drive/publish',driveId:id,actor:'officer'})
  expect(state.student.drives.find(d=>d.id===id)?.status).toBe('Published')
  expect(state.student.notifications[0].path).toBe(`drives/${id}`)
})
test('stage changes are scoped, terminal outcomes block actions and bulk changes are atomic', () => {
  let state = createDemoState()
  const candidate = 'app-quay-platform'
  expect(demoCommand(state,{type:'application/shortlist',driveId:'finch-data',applicationId:candidate}).result.ok).toBe(false)
  state = send(state,{type:'application/shortlist',driveId:'quay-platform',applicationId:candidate})
  expect(state.student.applications.find(a=>a.id===candidate).shortlisted).toBe(true)
  state = send(state,{type:'application/advance',driveId:'quay-platform',applicationId:candidate})
  expect(state.student.applications.find(a=>a.id===candidate).history.at(-1).label).toBe('Advanced to next stage')
  const rejected = demoCommand(state,{type:'application/reject',driveId:'quay-platform',applicationId:candidate,reason:''})
  expect(rejected.result.ok).toBe(false)
  const rollback = demoCommand(state,{type:'application/bulkAdvance',applicationIds:[candidate,'app-finch-junior']})
  expect(rollback.result.ok).toBe(false)
  expect(rollback.state).toBe(state)
  state = send(state,{type:'application/reject',driveId:'quay-platform',applicationId:candidate,reason:'Assessment outcome'})
  expect(demoCommand(state,{type:'application/advance',driveId:'quay-platform',applicationId:candidate}).result.ok).toBe(false)
})
test('assessments require assignment, score bounds, unique results and human outcome', () => {
  let state = createDemoState()
  expect(demoCommand(state,{type:'assessment/create',driveId:'quay-software',title:'Screen',maximum:100,passing:101}).result.ok).toBe(false)
  state = send(state,{type:'assessment/create',driveId:'quay-platform',title:'Technical screen',maximum:100,passing:60})
  const id=state.recruiter.assessments[0].id
  expect(demoCommand(state,{type:'assessment/result',assessmentId:id,applicationId:'app-quay-platform',score:70}).result.ok).toBe(false)
  state = send(state,{type:'assessment/assign',assessmentId:id,applicationId:'app-quay-platform'})
  state = send(state,{type:'assessment/attendance',assessmentId:id,applicationId:'app-quay-platform',present:true})
  expect(demoCommand(state,{type:'assessment/result',assessmentId:id,applicationId:'app-quay-platform',score:null}).result.ok).toBe(false)
  expect(demoCommand(state,{type:'assessment/result',assessmentId:id,applicationId:'app-quay-platform',score:101}).result.ok).toBe(false)
  state = send(state,{type:'assessment/result',assessmentId:id,applicationId:'app-quay-platform',score:60})
  expect(state.recruiter.assessmentResults[0].outcome).toBe('Meets threshold')
  expect(state.student.applications.find(a=>a.id==='app-quay-platform').status).toBe('Active')
  expect(demoCommand(state,{type:'assessment/result',assessmentId:id,applicationId:'app-quay-platform',score:61}).result.ok).toBe(false)
})
test('candidate and interviewer conflicts use half-open intervals, cancellation releases a slot', () => {
  let state = createDemoState()
  const candidate='app-quay-platform'
  const base={applicationId:candidate,at:'2027-02-20T10:00:00+05:30',duration:60,interviewerId:'recruiter-lumen-01'}
  state = send(state,{type:'interview/schedule',...base})
  expect(demoCommand(state,{type:'interview/schedule',...base,at:'2027-02-20T10:30:00+05:30'}).result.ok).toBe(false)
  expect(overlaps({at:base.at,duration:60},{at:'2027-02-20T11:00:00+05:30',duration:30})).toBe(false)
  const id=state.student.interviews.at(-1).id
  state = send(state,{type:'interview/cancel',interviewId:id,reason:'Schedule changed'})
  state = send(state,{type:'interview/schedule',...base})
  expect(state.student.interviews.at(-1).status).toBe('Scheduled')
})
test('the same interviewer cannot serve two candidates at once, even on different assigned drives', () => {
  let state=createDemoState()
  state={...state,student:studentReducer(state.student,{type:'apply',id:'quay-software'})}
  const at='2027-02-20T10:00:00+05:30'
  state=send(state,{type:'interview/schedule',applicationId:'app-quay-platform',at,duration:60,interviewerId:'recruiter-lumen-01'})
  const collision=demoCommand(state,{type:'interview/schedule',applicationId:'app-quay-software',at,duration:60,interviewerId:'recruiter-lumen-01'})
  expect(collision.result.ok).toBe(false)
  expect(collision.state).toBe(state)
  state=send(state,{type:'interview/schedule',applicationId:'app-quay-software',at,duration:60,interviewerId:'recruiter-lumen-02'})
  expect(state.student.interviews.at(-1).interviewerId).toBe('recruiter-lumen-02')
})
test('private evaluation history and offer counts distinguish issued from placed', () => {
  let state = createDemoState()
  const candidate='app-quay-platform',driveId='quay-platform'
  expect(demoCommand(state,{type:'evaluation/save',applicationId:candidate,scores:{technical:6,communication:3,problemSolving:3}}).result.ok).toBe(false)
  state = send(state,{type:'evaluation/save',applicationId:candidate,scores:{technical:3,communication:4,problemSolving:3},internalNotes:'Internal only'})
  expect(state.student.applications.find(a=>a.id===candidate).history.some(h=>JSON.stringify(h).includes('Internal only'))).toBe(false)
  state = send(state,{type:'evaluation/save',applicationId:candidate,scores:{technical:4,communication:4,problemSolving:3},feedback:'Proceed with review',final:true})
  expect(state.recruiter.evaluations[0].history).toHaveLength(2)
  expect(demoCommand(state,{type:'evaluation/save',applicationId:candidate,scores:{technical:4,communication:4,problemSolving:3}}).result.ok).toBe(false)
  expect(demoCommand(state,{type:'offer/issue',applicationId:candidate,driveId,fixed:900000,variable:0}).result.ok).toBe(false)
  state = send(state,{type:'application/select',applicationId:candidate,driveId})
  state = send(state,{type:'offer/issue',applicationId:candidate,driveId,fixed:900000,variable:0})
  expect(demoCommand(state,{type:'offer/issue',applicationId:candidate,driveId,fixed:900000,variable:0}).result.ok).toBe(false)
  expect(recruiterMetrics(state)).toMatchObject({offers:1,uniqueRecipients:1,accepted:0})
  expect(officerMetrics(state)).toMatchObject({offers:3,uniqueRecipients:1,placed:0})
  state = {...state,student:studentReducer(state.student,{type:'decide',id:state.student.offers.at(-1).id,value:'Accepted'})}
  expect(officerMetrics(state).placed).toBe(1)
})
test('notifications target the recipient, read independently, and do not contain internal notes', () => {
  let state=createDemoState()
  state=send(state,{type:'application/shortlist',applicationId:'app-quay-platform',driveId:'quay-platform'})
  expect(state.student.notifications[0].path).toBe('applications/app-quay-platform')
  const officerBefore=state.officer.notifications
  state=send(state,{type:'notification/readAll',role:'recruiter'})
  expect(state.recruiter.notifications.every(n=>n.read)).toBe(true)
  expect(state.officer.notifications).toBe(officerBefore)
  state=send(state,{type:'evaluation/save',applicationId:'app-quay-platform',scores:{technical:3,communication:3,problemSolving:4},internalNotes:'Confidential review only'})
  expect(JSON.stringify(state.student)).not.toContain('Confidential review only')
  expect(JSON.stringify(state.officer)).not.toContain('Confidential review only')
})
test('missing IDs and unrelated drives never mutate recruitment state', () => {
  const state=createDemoState()
  const commands=[
    {type:'drive/approve',actor:'officer'},
    {type:'drive/publish',driveId:'does-not-exist',actor:'officer'},
    {type:'application/advance',driveId:'quay-platform'},
    {type:'application/shortlist',driveId:'finch-junior',applicationId:'app-finch-junior'},
    {type:'assessment/assign',applicationId:'app-quay-platform'},
    {type:'assessment/result',score:60},
    {type:'interview/cancel',reason:'Changed'},
    {type:'interview/cancel',interviewId:'iv-data',applicationId:'app-quay-platform',reason:'Changed'},
    {type:'evaluation/save',scores:{technical:3,communication:3,problemSolving:3}},
    {type:'offer/issue',fixed:900000,variable:0},
    {type:'offer/withdraw',reason:'Changed'},
  ]
  for(const command of commands) {
    const outcome=demoCommand(state,command)
    expect(outcome.result.ok,command.type).toBe(false)
    expect(outcome.state).toBe(state)
  }
})
