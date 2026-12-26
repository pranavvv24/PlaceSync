import { useReducer } from 'react'
import { StudentContext } from './context'
import { initialState } from './data'
import { studentReducer } from './state'

export default function StudentProvider({ children }) {
  const [state, dispatch] = useReducer(studentReducer, undefined, initialState)
  return <StudentContext.Provider value={{ state, dispatch }}>{children}</StudentContext.Provider>
}
