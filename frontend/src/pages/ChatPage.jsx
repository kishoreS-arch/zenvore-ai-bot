import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import Sidebar from '../components/Sidebar'
import ChatArea from '../components/ChatArea'

export default function ChatPage() {
  const { currentUser } = useAuth()
  const [sessions, setSessions] = useState([])
  const [activeSession, setActiveSession] = useState(null)
  
  useEffect(() => {
    if (!currentUser) return
    const unsub = db.collection('sessions')
      .where('uid', '==', currentUser.uid)
      .orderBy('updatedAt', 'desc')
      .onSnapshot(snap => setSessions(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
    return unsub
  }, [currentUser])

  return (
    <div className="flex h-screen bg-[#0f0f13]">
      <Sidebar sessions={sessions} activeSession={activeSession} setActiveSession={setActiveSession} />
      <ChatArea activeSession={activeSession} setActiveSession={setActiveSession} />
    </div>
  )
}
