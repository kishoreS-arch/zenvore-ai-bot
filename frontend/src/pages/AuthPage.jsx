import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Zap } from 'lucide-react'

export default function AuthPage() {
  const { login, signUp, loginWithGoogle } = useAuth()
  const [isLogin, setIsLogin]     = useState(true)
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [loading, setLoading]     = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isLogin) await login(email, password)
      else await signUp(email, password)
    } catch (err) { alert(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0f0f13] px-4">
      <div className="w-full max-w-md bg-white/5 border border-white/10 p-8 rounded-2xl shadow-2xl backdrop-blur-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zenvora-500/20 border border-zenvora-500/30 mb-4">
            <Zap className="w-8 h-8 text-zenvora-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Zenvora AI</h1>
          <p className="text-gray-400 mt-2">{isLogin ? 'Welcome back!' : 'Create your account'}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zenvora-500" required />
          <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zenvora-500" required />
          <button type="submit" disabled={loading} className="w-full bg-zenvora-500 hover:bg-zenvora-400 text-white py-3 rounded-xl font-bold transition-all disabled:opacity-50">
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>
        <div className="flex items-center gap-3 my-6 text-gray-500 text-xs">
          <div className="flex-1 h-px bg-white/10"></div>OR<div className="flex-1 h-px bg-white/10"></div>
        </div>
        <button onClick={loginWithGoogle} className="w-full border border-white/10 hover:bg-white/5 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-medium">
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" />
          Continue with Google
        </button>
        <p className="text-center text-sm text-gray-400 mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"} <button onClick={()=>setIsLogin(!isLogin)} className="text-zenvora-500 hover:underline">{isLogin ? 'Sign Up' : 'Sign In'}</button>
        </p>
      </div>
    </div>
  )
}
