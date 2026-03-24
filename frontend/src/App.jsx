import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import ChatPage from './pages/ChatPage'
import AuthPage from './pages/AuthPage'

export default function App() {
  const { currentUser } = useAuth()
  return (
    <Routes>
      <Route path="/auth" element={!currentUser ? <AuthPage /> : <Navigate to="/" />} />
      <Route path="/" element={currentUser ? <ChatPage /> : <Navigate to="/auth" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
