import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { auth } from '../firebase'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, user => {
      setCurrentUser(user)
      setLoading(false)
    })
  }, [])

  const value = {
    currentUser,
    signUp: (email, pass) => createUserWithEmailAndPassword(auth, email, pass),
    login:  (email, pass) => signInWithEmailAndPassword(auth, email, pass),
    loginWithGoogle: () =>   signInWithPopup(auth, new (import('../firebase')).googleProvider()),
    logout: () => signOut(auth)
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
