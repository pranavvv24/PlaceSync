import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '../../context/ToastContext'
import OfficerLayout from '../../components/layout/OfficerLayout'
import StudentProvider from '../student/StudentProvider'
import OfficerPage from '../../pages/officer/OfficerPage'

export default function OfficerRoutes() {
  return <StudentProvider><ToastProvider><Routes><Route element={<OfficerLayout/>}>
    <Route index element={<Navigate replace to="/officer/dashboard"/>}/>
    {['dashboard','students','verification','students/import','companies','drives','drives/create','applications','recruitment','interviews','offers','policies','analytics','reports','announcements','notifications','settings'].map(path =>
      <Route key={path} path={path} element={<OfficerPage route={path}/>}/>)}
    <Route path="students/:id" element={<OfficerPage route="students/detail"/>}/>
    <Route path="companies/:id" element={<OfficerPage route="companies/detail"/>}/>
    <Route path="drives/:id" element={<OfficerPage route="drives/detail"/>}/>
    <Route path="drives/:id/edit" element={<OfficerPage route="drives/edit"/>}/>
    <Route path="*" element={<OfficerPage route="missing"/>}/>
  </Route></Routes></ToastProvider></StudentProvider>
}
