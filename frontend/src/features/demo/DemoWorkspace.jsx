import { Outlet } from 'react-router-dom'
import { DemoProvider } from './DemoProvider'

export default function DemoWorkspace() {
  return <DemoProvider><Outlet /></DemoProvider>
}
