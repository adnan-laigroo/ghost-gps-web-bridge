import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User } from '@firebase/auth'
import { firebaseAuth, firebaseConfigured } from './firebase'

type AuthValue = { user: User | null; ready: boolean; configured: boolean; signIn: (email: string, password: string) => Promise<void>; signUp: (email: string, password: string) => Promise<void>; resetPassword: (email: string) => Promise<void>; logOut: () => Promise<void> }
const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!firebaseConfigured)
  useEffect(() => {
    if (!firebaseAuth) return
    return onAuthStateChanged(firebaseAuth, current => { setUser(current); setReady(true) })
  }, [])
  const value = useMemo<AuthValue>(() => ({
    user, ready, configured: firebaseConfigured,
    signIn: async (email, password) => { if (!firebaseAuth) throw new Error('Firebase is not configured.'); await signInWithEmailAndPassword(firebaseAuth, email, password) },
    signUp: async (email, password) => { if (!firebaseAuth) throw new Error('Firebase is not configured.'); await createUserWithEmailAndPassword(firebaseAuth, email, password) },
    resetPassword: async email => { if (!firebaseAuth) throw new Error('Firebase is not configured.'); await sendPasswordResetEmail(firebaseAuth, email) },
    logOut: async () => { if (firebaseAuth) await signOut(firebaseAuth) },
  }), [user, ready])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
