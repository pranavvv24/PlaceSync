import { BrowserRouter, Route, Routes } from 'react-router-dom'
import DevelopmentStatusPage from './pages/DevelopmentStatusPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DevelopmentStatusPage />} />
      </Routes>
    </BrowserRouter>
  )
}
