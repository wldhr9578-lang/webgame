import Home from './pages/Home'
import Collection from './pages/Collection'
import Gacha from './pages/Gacha'
import Diary from './pages/Diary'
import Settings from './pages/Settings'
import QRCodePage from './pages/QRCode'
import Onboarding from './pages/Onboarding'
import { Navigate, Route, Routes } from 'react-router-dom'
import useGameStore from './store/useGameStore'

function App() {
  const { state } = useGameStore()
  const isOnboarded = Boolean(state.user?.onboarded)

  return (
    <Routes>
      <Route
        path="/"
        element={isOnboarded ? <Home /> : <Navigate to="/onboarding" replace />}
      />
      <Route
        path="/onboarding"
        element={isOnboarded ? <Navigate to="/" replace /> : <Onboarding />}
      />
      <Route
        path="/gacha"
        element={isOnboarded ? <Gacha /> : <Navigate to="/onboarding" replace />}
      />
      <Route
        path="/diary"
        element={isOnboarded ? <Diary /> : <Navigate to="/onboarding" replace />}
      />
      <Route
        path="/collection"
        element={isOnboarded ? <Collection /> : <Navigate to="/onboarding" replace />}
      />
      <Route
        path="/settings"
        element={isOnboarded ? <Settings /> : <Navigate to="/onboarding" replace />}
      />
      <Route
        path="/qrcode"
        element={isOnboarded ? <QRCodePage /> : <Navigate to="/onboarding" replace />}
      />
    </Routes>
  )
}

export default App
