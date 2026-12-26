import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Component, lazy, Suspense } from 'react'
import PublicLayout from './components/layout/PublicLayout'
import LandingPage from './pages/public/LandingPage'
import { ContactPage, LegalPage, NotFoundPage } from './pages/public/InformationPages'
import { Spinner } from './components/ui/Display'

const PreviewRoutes = import.meta.env.DEV ? lazy(() => import('./features/preview/PreviewRoutes')) : null
const Showcase = import.meta.env.DEV ? lazy(() => import('./pages/DesignShowcasePage')) : null
const StudentRoutes = import.meta.env.DEV ? lazy(() => import('./features/student/StudentRoutes')) : null
const OfficerRoutes = import.meta.env.DEV ? lazy(() => import('./features/officer/OfficerRoutes')) : null
const RecruiterRoutes = import.meta.env.DEV ? lazy(() => import('./features/recruiter/RecruiterRoutes')) : null
const DemoWorkspace = import.meta.env.DEV ? lazy(() => import('./features/demo/DemoWorkspace')) : null
const StudentConcept = import.meta.env.DEV ? lazy(() => import('./pages/StudentPreviewPage')) : null
const AuthLayout = lazy(() => import('./components/layout/AuthLayout'))
const DevelopmentStatusPage = lazy(() => import('./pages/DevelopmentStatusPage'))
const authRoutes = ['login', 'register', 'forgot-password', 'reset-password', 'verify-email', 'accept-invitation']

class PageBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="reading"><h1>This page could not open</h1>
      <p>Reload to try again, or return to the public website.</p>
      <button className="btn btn-outline" onClick={() => window.location.reload()}>Reload page</button> <a className="btn btn-primary" href="/">Return home</a></main>
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <PageBoundary><Suspense fallback={<main className="reading"><Spinner label="Loading page…" /></main>}><Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="contact" element={<ContactPage />} />
          {['privacy', 'terms'].map(page => <Route key={page} path={page} element={<LegalPage page={page} />} />)}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        {authRoutes.map(page => <Route key={page} path={page} element={<AuthLayout key={page} page={page} />} />)}
        <Route path="status" element={<DevelopmentStatusPage />} />
        {import.meta.env.DEV && <Route element={<DemoWorkspace />}>
          <Route path="student/*" element={<StudentRoutes />} />
          <Route path="officer/*" element={<OfficerRoutes />} />
          <Route path="recruiter/*" element={<RecruiterRoutes />} />
        </Route>}
        {import.meta.env.DEV && <Route element={<PreviewRoutes />}>
          <Route path="design-system" element={<Showcase />} />
          <Route path="preview/student" element={<StudentConcept />} />
        </Route>}
      </Routes></Suspense></PageBoundary>
    </BrowserRouter>
  )
}
