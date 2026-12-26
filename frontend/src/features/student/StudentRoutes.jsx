import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '../../context/ToastContext'
import StudentLayout from '../../components/layout/StudentLayout'
import StudentProvider from './StudentProvider'
import { Missing } from './UI'
import Dashboard from '../../pages/student/Dashboard'
import { DrivesPage, DrivePage, ApplicationsPage, ApplicationPage } from '../../pages/student/Discovery'
import { OffersPage, InterviewsPage } from '../../pages/student/RecruitmentPages'
import { ProfilePage, ResumePage, SkillsPage } from '../../pages/student/CareerPages'
import { EligibilityPage, PolicyPage, SkillGapPage } from '../../pages/student/DecisionPages'
import Trends from '../../pages/student/Trends'
import { NotificationsPage, SettingsPage } from '../../pages/student/AccountPages'

export default function StudentRoutes() {
  return <StudentProvider><ToastProvider><Routes><Route element={<StudentLayout />}>
    <Route index element={<Navigate replace to="/student/dashboard" />} />
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="drives" element={<DrivesPage />} /><Route path="drives/:driveId" element={<DrivePage />} />
    <Route path="applications" element={<ApplicationsPage />} /><Route path="applications/:applicationId" element={<ApplicationPage />} />
    <Route path="interviews" element={<InterviewsPage />} /><Route path="offers" element={<OffersPage />} />
    <Route path="profile" element={<ProfilePage />} /><Route path="skills" element={<SkillsPage />} /><Route path="resume" element={<ResumePage />} />
    <Route path="eligibility-simulator" element={<EligibilityPage />} /><Route path="skill-gap" element={<SkillGapPage />} />
    <Route path="policy-simulator" element={<PolicyPage />} /><Route path="placement-trends" element={<Trends />} />
    <Route path="notifications" element={<NotificationsPage />} /><Route path="settings" element={<SettingsPage />} />
    <Route path="*" element={<Missing />} />
  </Route></Routes></ToastProvider></StudentProvider>
}
