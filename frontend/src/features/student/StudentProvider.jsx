import { StudentContext } from './context'
import { useDemo } from '../demo/context'

export default function StudentProvider({ children }) {
  const { state: demo, dispatch } = useDemo()
  const state = demo.student
  return <StudentContext.Provider value={{ state, dispatch }}>{children}</StudentContext.Provider>
}
