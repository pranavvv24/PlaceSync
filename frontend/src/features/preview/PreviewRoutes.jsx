import AppShell from '../../components/layout/AppShell'
import { ToastProvider } from '../../context/ToastContext'

export default function PreviewRoutes() {
  return <ToastProvider><AppShell /></ToastProvider>
}
