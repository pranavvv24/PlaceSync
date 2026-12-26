import { useReducer } from 'react'
import { studentReducer } from '../student/state'
import { DemoContext } from './context'
import { demoCommand } from '../recruiter/commands'
import { createDemoState } from './seed'
function reducer(state, action) {
  if (['participation/','drive/','application/','interview/','assessment/','evaluation/','offer/','notification/'].some(prefix => action.type.startsWith(prefix))) {
    const outcome = demoCommand(state, action)
    return outcome.result.ok ? { ...outcome.state, lastResult: { ...outcome.result, commandId: action.commandId } } :
      { ...state, lastResult: { ...outcome.result, commandId: action.commandId } }
  }
  if (['apply', 'withdraw', 'decide', 'profile', 'skill', 'resume', 'read', 'preference'].includes(action.type)) {
    const student = studentReducer(state.student, action)
    if (student === state.student) return state
    if (action.type === 'apply') {
      const drive = student.drives.find(d => d.id === action.id)
      const officer = { ...state.officer, notifications: [{id:`application-${state.officer.notifications.length+1}`, category:'Applications',
        title:`New application for ${drive?.title || 'placement drive'}`, path:'applications', read:false, at:'2027-02-14T09:00:00+05:30'},...state.officer.notifications] }
      const recruiter = state.recruiter.drives.some(d => d.id === action.id && d.assigned !== false) ?
        { ...state.recruiter, notifications:[{id:`application-${state.recruiter.notifications.length+1}`,category:'Applications',
          title:`New application for ${drive?.title}`, path:'applicants', read:false, at:'2027-02-14T09:00:00+05:30'},...state.recruiter.notifications] } : state.recruiter
      return { ...state, student, officer, recruiter }
    }
    if (action.type !== 'decide') return { ...state, student }
    const offer = student.offers.find(o => o.id === action.id)
    const driveId = student.applications.find(a => a.id === offer?.applicationId)?.driveId
    const officer = { ...state.officer, notifications: [{ id:`response-${state.officer.notifications.length+1}`, category:'Offers',
      title:`Student ${offer.status.toLowerCase()} an offer`, path:'offers', read:false, at:'2027-02-14T09:00:00+05:30' }, ...state.officer.notifications] }
    if (!state.recruiter.drives.some(d => d.id === driveId && d.assigned !== false)) return { ...state, student, officer }
    return { ...state, student, officer, recruiter: { ...state.recruiter, activity:[
      {id:`activity-${state.recruiter.activity.length+1}`,actorId:'lantern-demo-student',actorRole:'student',
        action:`offer/${offer.status.toLowerCase()}`,targetId:offer.id,from:'Pending',to:offer.status,reason:'',at:'2027-02-14T09:00:00+05:30'},...state.recruiter.activity],
      notifications: [
      { id:`response-${state.recruiter.notifications.length+1}`, category:'Offers', title:`Student ${offer.status.toLowerCase()} an offer`,
        path:'offers', read:false, at:'2027-02-14T09:00:00+05:30' }, ...state.recruiter.notifications] } }
  }
  if (action.type === 'verify') {
    const target = state.officer.students.find(item => item.id === action.id)
    return { ...state, officer: { ...state.officer, students: state.officer.students.map(item => item.id === action.id ? { ...item, verification: 'Verified' } : item), activity: [{ id: `activity-${state.officer.activity.length + 1}`, label: `Academic record verified for ${target?.name || 'student'}`, at: '14 February 2027' }, ...state.officer.activity] } }
  }
  if (action.type === 'archiveStudent') return { ...state, officer: { ...state.officer, students: state.officer.students.map(item => item.id === action.id ? { ...item, archived: true } : item) } }
  if (action.type === 'markOfficerRead') return { ...state, officer: { ...state.officer, notifications: state.officer.notifications.map(item => ({ ...item, read: true })) } }
  if (action.type === 'announcement') return { ...state, officer: { ...state.officer, activity: [{ id: `activity-${state.officer.activity.length + 1}`, label: `Announcement published: ${action.value.title}`, at: '14 February 2027' }, ...state.officer.activity] }, student: { ...state.student, notifications: [{ id: `event-${state.student.notifications.length}`, category: 'Deadlines', title: action.value.title, path: 'notifications', read: false, at: '2027-02-14T09:00:00+05:30' }, ...state.student.notifications] } }
  if (action.type === 'reset') return createDemoState()
  return state
}
export function DemoProvider({ children }) { const [state, dispatch] = useReducer(reducer, undefined, createDemoState); return <DemoContext.Provider value={{ state, dispatch }}>{children}</DemoContext.Provider> }
