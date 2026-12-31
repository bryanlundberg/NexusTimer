import { openDB, IDBPDatabase, IDBPTransaction } from 'idb'
import { normalizeCubeSolves } from '@/entities/cube/lib/normalizeCubeSolves'

const VERSION = 6
const DB_NAME = 'IDBWrapper-nx-data'

const LOST_CONNECTION_ERRORS = new Set(['InvalidStateError', 'UnknownError'])

type Database = IDBPDatabase<any>

const isLostConnection = (error: unknown) => LOST_CONNECTION_ERRORS.has((error as Error | null)?.name ?? '')

class IDBWrapper {
  private connection: Promise<Database> | null = null
  private db: Database | null = null

  get ready() {
    return this.db !== null
  }

  async open() {
    await this.connect()
  }

  private connect(): Promise<Database> {
    if (this.connection) return this.connection

    const forget = () => {
      if (this.connection !== connection) return
      this.connection = null
      this.db = null
    }

    const connection: Promise<Database> = openDB(DB_NAME, VERSION, {
      upgrade: (db, oldVersion, _newVersion, transaction) => {
        if (!db.objectStoreNames.contains('nx-data')) {
          db.createObjectStore('nx-data', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('nx-images')) {
          db.createObjectStore('nx-images', { keyPath: 'name' })
        }
        if (oldVersion > 0 && oldVersion < 6) {
          void sortStoredSolves(transaction)
        }
      },
      blocking: () => {
        forget()
        void connection.then((db) => db.close())
      },
      terminated: forget
    })

    this.connection = connection
    connection.then((db) => {
      if (this.connection === connection) this.db = db
    }, forget)
    return connection
  }

  private async run<T>(operation: (db: Database) => Promise<T>): Promise<T> {
    const connection = this.connect()
    const db = await connection
    try {
      return await operation(db)
    } catch (error) {
      if (!isLostConnection(error)) throw error
      if (this.connection === connection) {
        this.connection = null
        this.db = null
      }
      db.close()
      return await operation(await this.connect())
    }
  }

  create(storeName: string, _schema?: unknown) {
    return {
      get: (key: IDBValidKey) => this.run((db) => db.get(storeName, key)),
      add: (value: any): Promise<any> => this.run((db) => db.add(storeName, value)),
      put: (value: any): Promise<any> => this.run((db) => db.put(storeName, value)),
      delete: (key: IDBValidKey) => this.run((db) => db.delete(storeName, key)),
      clear: () => this.run((db) => db.clear(storeName)),
      replaceAll: (values: any[]) =>
        this.run(async (db) => {
          const tx = db.transaction(storeName, 'readwrite')
          await Promise.all([tx.store.clear(), ...values.map((value) => tx.store.put(value)), tx.done])
        }),
      transformAll: (compute: (values: any[]) => any[]) =>
        this.run(async (db) => {
          const tx = db.transaction(storeName, 'readwrite')
          let next: any[]
          try {
            next = compute(await tx.store.getAll())
          } catch (error) {
            try {
              tx.abort()
            } catch {}
            await tx.done.catch(() => {})
            throw error
          }
          await Promise.all([tx.store.clear(), ...next.map((value) => tx.store.put(value)), tx.done])
          return next
        }),
      find: () => ({
        get: () => this.run((db) => db.getAll(storeName))
      })
    }
  }
}

export async function sortStoredSolves(transaction: IDBPTransaction<any, string[], 'versionchange'>) {
  let cursor = await transaction.objectStore('nx-data').openCursor()
  while (cursor) {
    let normalized = cursor.value
    try {
      normalized = normalizeCubeSolves(cursor.value)
    } catch {}
    if (normalized !== cursor.value) await cursor.update(normalized)
    cursor = await cursor.continue()
  }
}

export const database = new IDBWrapper()
