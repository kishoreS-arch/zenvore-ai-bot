import { useAuth } from '../contexts/AuthContext'
import { Plus, LogOut, MessageSquare } from 'lucide-react'
import { db } from '../firebase'
import firebase from 'firebase/compat/app'

export default function Sidebar({ sessions, activeSession, setActiveSession }) {
  const { logout, currentUser } = useAuth()

  const handleNewChat = async () => {
    const ref = await db.collection('sessions').add({
      uid: currentUser.uid,
      title: 'New Chat',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    setActiveSession(ref.id)
  }

  return (
    <aside className="w-64 bg-[#0a0a0f] border-r border-white/5 flex flex-col hidden md:flex">
      <div className="p-4 border-b border-white/5">
        <h1 className="font-bold text-white flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-zenvora-500 animate-pulse" />
          Zenvora AI
        </h1>
      </div>
      <div className="p-3">
        <button onClick={handleNewChat} className="w-full bg-zenvora-500 hover:bg-zenvora-400 py-2.5 rounded-xl flex items-center justify-center gap-2 font-medium text-sm transition-all shadow-lg shadow-zenvora-500/20">
          <Plus className="w-4 h-4" /> New Chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {sessions.map(s => (
          <button key={s.id} onClick={()=>setActiveSession(s.id)} className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all truncate ${activeSession === s.id ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
            <MessageSquare className="w-3 h-3 inline mr-2 opacity-50" />
            {s.title}
          </button>
        ))}
      </div>
      <div className="p-4 border-t border-white/5">
        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-400/10 transition-all">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  )
}
