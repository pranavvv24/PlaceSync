import { useDemo } from '../demo/context'

export const useRecruiter = () => {
  const { state, dispatch } = useDemo()
  const recruiter = state.recruiter
  const drives = recruiter.status === 'Active' ? recruiter.drives.filter(d => d.companyId === recruiter.companyId && d.assigned !== false) : []
  const applications = state.student.applications.filter(application => drives.some(drive => drive.id === application.driveId))
  const authorized = new Set(applications.map(a=>a.id))
  const assessments = recruiter.assessments.filter(a=>drives.some(d=>d.id===a.driveId))
  const assessmentIds = new Set(assessments.map(a=>a.id))
  const view = { recruiter: { ...recruiter, drives, assessments,
    assessmentResults:recruiter.assessmentResults.filter(r=>assessmentIds.has(r.assessmentId)&&authorized.has(r.applicationId)),
    evaluations:recruiter.evaluations.filter(e=>authorized.has(e.applicationId)) }, student: {
    applications, interviews:state.student.interviews.filter(i=>authorized.has(i.applicationId)),
    offers:state.student.offers.filter(o=>authorized.has(o.applicationId)),
    departments:Object.fromEntries(applications.map(a=>[a.studentId,state.officer.students.find(s=>s.id===a.studentId)?.department || 'Unknown'])),
    profile:{name:state.student.profile.name},
  } }
  return { state:view, recruiter:view.recruiter, drives, applications, dispatch }
}
