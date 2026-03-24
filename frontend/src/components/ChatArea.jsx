import { useState, useEffect } from 'react'
import { db } from '../firebase'
import firebase from 'firebase/compat/app'
import { useAuth } from '../contexts/AuthContext'
import { ArrowRight, Sparkles } from 'lucide-react'

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

export default function ChatArea({ activeSession, setActiveSession }) {
  const { currentUser } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!activeSession) { setMessages([]); return }
    const unsub = db.collection('sessions').doc(activeSession).collection('messages')
      .orderBy('createdAt', 'asc')
      .onSnapshot(snap => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
    return unsub
  }, [activeSession])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || loading) return
    
    let sId = activeSession
    if (!sId) {
      const ref = await db.collection('sessions').add({
        uid: currentUser.uid, title: text.slice(0, 30), 
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      })
      sId = ref.id
      setActiveSession(sId)
    }

    setInput('')
    setLoading(true)
    await db.collection('sessions').doc(sId).collection('messages').add({
      role: 'user', content: text, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    })

    try {
      const token = await currentUser.getIdToken()
      const res = await fetch(`${BACKEND}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ message: text, session_id: sId })
      })
      const data = await res.json()
      await db.collection('sessions').doc(sId).collection('messages').add({
        role: 'assistant', content: data.response, createdAt: firebase.firestore.FieldValue.serverTimestamp()
      })
      await db.collection('sessions').doc(sId).update({ updatedAt: firebase.firestore.FieldValue.serverTimestamp() })
    } catch (err) { alert(err.message) }
    finally { setLoading(false) }
  }

  return (
    <main className="flex-1 flex flex-col h-full bg-[#0f0f13]">
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        {messages.length === 0 && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto pb-20">
            <Sparkles className="w-12 h-12 text-zenvora-500 mb-6" />
            <h1 className="text-3xl font-bold mb-3">Zenvora AI</h1>
            <p className="text-gray-400">Your assistant for everything about Zenvora club.</p>
          </div>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-4 max-w-[85%] ${m.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && <div className="text-zenvora-400 text-xs animate-pulse">Thinking...</div>}
      </div>
      <div className="p-4 md:p-8 pt-0">
        <div className="max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-2xl p-1 flex items-center shadow-2xl backdrop-blur-md">
          <textarea rows="1" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter' && !e.shiftKey){e.preventDefault(); handleSend();}}} placeholder="Ask Zenvora AI..." className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm resize-none text-white"></textarea>
          <button onClick={handleSend} disabled={!input.trim() || loading} className="w-10 h-10 rounded-xl bg-zenvora-500 text-white flex items-center justify-center disabled:opacity-30 hover:scale-105 transition-all">
            <ArrowRight className="w-5 h-5"/>
          </button>
        </div>
      </div>
    </main>
  )
}
