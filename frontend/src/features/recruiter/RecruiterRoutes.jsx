import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '../../context/ToastContext'
import RecruiterLayout from '../../components/layout/RecruiterLayout'
import RecruiterPage from '../../pages/recruiter/RecruiterPage'

const routes = ['dashboard','company','institutions','drives','drives/create','applicants','shortlists','pipeline','assessments','interviews','evaluations','offers','analytics','reports','notifications','settings']
export default function RecruiterRoutes() {
  return <ToastProvider><Routes><Route element={<RecruiterLayout/>}><Route index element={<Navigate replace to="/recruiter/dashboard"/>}/>{routes.map(route => <Route key={route} path={route} element={<RecruiterPage route={route}/>}/>)}
    <Route path="recruitment" element={<Navigate replace to="/recruiter/pipeline"/>}/>
    <Route path="shortlisted" element={<Navigate replace to="/recruiter/shortlists"/>}/>
    <Route path="drives/:driveId" element={<RecruiterPage route="drives/detail"/>}/><Route path="drives/:driveId/edit" element={<RecruiterPage route="drives/edit"/>}/><Route path="applicants/:applicationId" element={<RecruiterPage route="applicants/detail"/>}/><Route path="*" element={<RecruiterPage route="missing"/>}/>
  </Route></Routes></ToastProvider>
}
