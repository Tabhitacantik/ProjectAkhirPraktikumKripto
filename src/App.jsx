import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import VaultPage from './pages/VaultPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/vault" element={<VaultPage />} />
    </Routes>
  )
}
