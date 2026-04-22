import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
// ─── Firestore Database Helpers ──────────────────────────
import {
  doc, setDoc, getDoc, updateDoc, collection,
  addDoc, query, where, getDocs, serverTimestamp,
  orderBy, limit, Timestamp, deleteDoc
} from 'firebase/firestore'
import { db, storage } from './firebase'
import { RoadmapMonth } from './gemini'

// ── User Profile ─────────────────────────────────────────
export interface UserProfile {
  uid: string
  name: string
  email: string
  country: string
  gpa: string
  ielts: string
  toefl?: string
  activities: string
  targetCountries: string[]
  dreamUniversity: string
  program?: string
  createdAt?: Timestamp
  updatedAt?: Timestamp
}

export async function saveUserProfile(uid: string, profile: Partial<UserProfile>) {
  const ref = doc(db, 'users', uid)
  await setDoc(ref, { ...profile, uid, updatedAt: serverTimestamp() }, { merge: true })
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  return snap.exists() ? (snap.data() as UserProfile) : null
}

// ── Chat History ──────────────────────────────────────────
export interface ChatEntry {
  uid: string
  role: 'user' | 'ai'
  text: string
  createdAt?: Timestamp
}

export async function saveChatMessage(uid: string, role: 'user' | 'ai', text: string) {
  await addDoc(collection(db, 'chats'), { uid, role, text, createdAt: serverTimestamp() })
}

export async function getChatHistory(uid: string, limitCount = 50): Promise<ChatEntry[]> {
  const q = query(collection(db, 'chats'), where('uid', '==', uid), orderBy('createdAt', 'asc'), limit(limitCount))
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as ChatEntry)
}

// ── Generated Documents ───────────────────────────────────
export interface GeneratedDoc {
  uid: string
  type: 'sop' | 'cv' | 'lor' | 'financial'
  university: string
  program: string
  content: string
  createdAt?: Timestamp
}

export async function saveGeneratedDoc(uid: string, docData: Omit<GeneratedDoc, 'uid' | 'createdAt'>) {
  await addDoc(collection(db, 'documents'), { ...docData, uid, createdAt: serverTimestamp() })
}

export async function getUserDocuments(uid: string): Promise<GeneratedDoc[]> {
  const q = query(collection(db, 'documents'), where('uid', '==', uid), orderBy('createdAt', 'desc'), limit(20))
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as GeneratedDoc)
}

// ── Roadmap ──────────────────────────────────────────────
export interface StoredRoadmap {
  uid: string
  months: RoadmapMonth[]
  completedTasks: string[]  // "MonthName-taskIndex"
  generatedAt?: Timestamp
  updatedAt?: Timestamp
}

export async function saveRoadmapData(uid: string, months: RoadmapMonth[]) {
  const ref = doc(db, 'roadmap', uid)
  const existing = await getDoc(ref)
  const completedTasks = existing.exists() ? (existing.data().completedTasks || []) : []
  await setDoc(ref, { uid, months, completedTasks, updatedAt: serverTimestamp() }, { merge: false })
}

export async function getRoadmapData(uid: string): Promise<StoredRoadmap | null> {
  const ref = doc(db, 'roadmap', uid)
  const snap = await getDoc(ref)
  return snap.exists() ? (snap.data() as StoredRoadmap) : null
}

export async function updateRoadmapProgress(uid: string, completedTasks: string[]) {
  const ref = doc(db, 'roadmap', uid)
  await setDoc(ref, { completedTasks, updatedAt: serverTimestamp() }, { merge: true })
}

// Legacy compatibility
export async function saveRoadmapProgress(uid: string, completedTasks: string[]) {
  return updateRoadmapProgress(uid, completedTasks)
}

export async function getRoadmapProgress(uid: string): Promise<string[]> {
  const ref = doc(db, 'roadmap', uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) return []
  return (snap.data().completedTasks as string[]) || []
}

// ── Certificate / File uploads ────────────────────────────

export interface UploadedFile {
  name: string
  url: string
  path: string
  size: number
  type: string
  uploadedAt: string
}

export async function uploadCertificate(uid: string, file: File): Promise<UploadedFile> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `users/${uid}/certificates/${Date.now()}_${safeName}`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  const url = await getDownloadURL(storageRef)
  // Save metadata to Firestore
  await addDoc(collection(db, 'certificates'), {
    uid, name: file.name, url, path,
    size: file.size, type: file.type,
    uploadedAt: new Date().toISOString(),
    createdAt: serverTimestamp(),
  })
  return { name: file.name, url, path, size: file.size, type: file.type, uploadedAt: new Date().toISOString() }
}

export async function getUserCertificates(uid: string): Promise<UploadedFile[]> {
  const q = query(collection(db, 'certificates'), where('uid', '==', uid), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as UploadedFile)
}

export async function deleteCertificate(uid: string, path: string) {
  const storageRef = ref(storage, path)
  await deleteObject(storageRef).catch(() => {})
  // Remove from Firestore
  const q = query(collection(db, 'certificates'), where('uid', '==', uid), where('path', '==', path))
  const snap = await getDocs(q)
  snap.docs.forEach(d => deleteDoc(doc(db, 'certificates', d.id)).catch(() => {}))
}
