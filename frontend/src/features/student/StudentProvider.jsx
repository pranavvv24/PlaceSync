import { StudentContext } from './context'
import { useDemo } from '../demo/context'
import { studentAcademics } from '../officer/commands'

export default function StudentProvider({ children }) {
  const { state: demo, dispatch } = useDemo()
  const state = { ...demo.student,
    academics: studentAcademics(demo.officer.students.find(item => item.id === 'lantern-demo-student')),
    policy: demo.officer.policies.find(item => item.id === demo.officer.activePolicyId)?.mode }
  return <StudentContext.Provider value={{ state, dispatch }}>{children}</StudentContext.Provider>
}
