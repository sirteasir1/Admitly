'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { saveUserProfile, getUserProfile, UserProfile } from '@/lib/db'

interface User {
  uid: string
  name: string
  email: string
  avatar: string
  profile?: UserProfile | null
}

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => void
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

function fbUserToUser(fb: FirebaseUser, profile?: UserProfile | null): User {
  return {
    uid: fb.uid,
    name: fb.displayName || fb.email?.split('@')[0] || 'User',
    email: fb.email || '',
    avatar: (fb.displayName || fb.email || 'U')[0].toUpperCase(),
    profile,
  }
}

// Map Firebase error codes to friendly messages
function firebaseErrMsg(code: string): string {
  const map: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered. Try signing in.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/too-many-requests': 'Too many failed attempts. Please wait a few minutes.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
  }
  return map[code] || 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fb) => {
      if (fb) {
        const profile = await getUserProfile(fb.uid).catch(() => null)
        setUser(fbUserToUser(fb, profile))
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const profile = await getUserProfile(cred.user.uid).catch(() => null)
      setUser(fbUserToUser(cred.user, profile))
      return { ok: true }
    } catch (err: any) {
      return { ok: false, error: firebaseErrMsg(err?.code || '') }
    }
  }

  const signUp = async (name: string, email: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      await saveUserProfile(cred.user.uid, {
        uid: cred.user.uid, name, email,
        country: '', gpa: '', ielts: '', activities: '',
        targetCountries: [], dreamUniversity: '',
      })
      const profile = await getUserProfile(cred.user.uid).catch(() => null)
      setUser(fbUserToUser(cred.user, profile))
      return { ok: true }
    } catch (err: any) {
      return { ok: false, error: firebaseErrMsg(err?.code || '') }
    }
  }

  const signOut = async () => {
    await firebaseSignOut(auth)
    setUser(null)
  }

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) return
    await saveUserProfile(user.uid, data)
    const profile = await getUserProfile(user.uid).catch(() => null)
    setUser(prev => prev ? { ...prev, profile } : null)
  }

  const refreshProfile = async () => {
    if (!user) return
    const profile = await getUserProfile(user.uid).catch(() => null)
    setUser(prev => prev ? { ...prev, profile } : null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, updateUserProfile, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
