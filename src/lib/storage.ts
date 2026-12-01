import type { Database } from '@/types/database'

const DB_NAME = 'drivepulse'
const DB_VERSION = 1

type StoreName = keyof Database['public']['Tables'] | 'sync_queue'

interface SyncOp {
  id: string
  table: StoreName
  op: 'create' | 'update' | 'delete'
  payload: any
  sync_id: string
  created_at: string
  organization_id?: string | null
}

class DrivePulseStore {
  private db: IDBDatabase | null = null

  async open(): Promise<void> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains('organizations'))
          db.createObjectStore('organizations', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('profiles'))
          db.createObjectStore('profiles', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('memberships'))
          db.createObjectStore('memberships', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('students'))
          db.createObjectStore('students', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('instructors'))
          db.createObjectStore('instructors', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('skill_catalog'))
          db.createObjectStore('skill_catalog', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('lessons'))
          db.createObjectStore('lessons', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('lesson_skills'))
          db.createObjectStore('lesson_skills', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('skill_observations'))
          db.createObjectStore('skill_observations', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('learning_goals'))
          db.createObjectStore('learning_goals', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('progress_snapshots'))
          db.createObjectStore('progress_snapshots', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('audit_logs'))
          db.createObjectStore('audit_logs', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('sync_queue'))
          db.createObjectStore('sync_queue', { keyPath: 'id' })
      }
      req.onsuccess = () => {
        this.db = req.result
        resolve()
      }
      req.onerror = () => reject(req.error)
    })
  }

  private ensureOpen() {
    if (!this.db) throw new Error('IndexedDB not opened')
    return this.db
  }

  async get<T = any>(storeName: StoreName, id: string): Promise<T | null> {
    const db = this.ensureOpen()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      const r = store.get(id)
      r.onsuccess = () => resolve(r.result ?? null)
      r.onerror = () => reject(r.error)
    })
  }

  async getAll<T = any>(storeName: StoreName): Promise<T[]> {
    const db = this.ensureOpen()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      const r = store.getAll()
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => reject(r.error)
    })
  }

  async add<T = any>(storeName: StoreName, item: T): Promise<void> {
    const db = this.ensureOpen()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      const r = store.add(item)
      r.onsuccess = () => resolve()
      r.onerror = () => reject(r.error)
    })
  }

  async put<T = any>(storeName: StoreName, item: T): Promise<void> {
    const db = this.ensureOpen()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      const r = store.put(item)
      r.onsuccess = () => resolve()
      r.onerror = () => reject(r.error)
    })
  }

  async del(storeName: StoreName, id: string): Promise<void> {
    const db = this.ensureOpen()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      const r = store.delete(id)
      r.onsuccess = () => resolve()
      r.onerror = () => reject(r.error)
    })
  }

  async queue(op: Omit<SyncOp, 'id' | 'created_at'>): Promise<void> {
    const db = this.ensureOpen()
    const syncId: SyncOp = {
      ...op,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction('sync_queue', 'readwrite')
      const store = tx.objectStore('sync_queue')
      const r = store.add(syncId)
      r.onsuccess = () => resolve()
      r.onerror = () => reject(r.error)
    })
  }

  async getPendingQueue(): Promise<SyncOp[]> {
    const db = this.ensureOpen()
    return this.getAll<SyncOp>('sync_queue')
  }

  async removeFromQueue(id: string): Promise<void> {
    return this.del('sync_queue', id)
  }
}

export const store = new DrivePulseStore()

export function nowISO() {
  return new Date().toISOString()
}

export function genId() {
  return crypto.randomUUID()
}
