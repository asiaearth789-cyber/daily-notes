import type { Note } from '../types/note'

const databaseName = 'noted-workspace'
const storeName = 'notes'
let databasePromise: Promise<IDBDatabase> | null = null

const openDatabase = (): Promise<IDBDatabase> => {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1)

      request.onupgradeneeded = () => {
        const database = request.result
        if (!database.objectStoreNames.contains(storeName)) {
          database.createObjectStore(storeName, { keyPath: 'id' })
        }
      }

      request.onsuccess = () => {
        const database = request.result
        database.onversionchange = () => {
          database.close()
          databasePromise = null
        }
        resolve(database)
      }

      request.onerror = () => {
        reject(request.error ?? new Error('Could not open local note storage.'))
      }

      request.onblocked = () => {
        reject(new Error('Local note storage is blocked by another open tab.'))
      }
    })

    void databasePromise.catch(() => {
      databasePromise = null
    })
  }

  return databasePromise
}

const runRequest = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode)
    const request = action(transaction.objectStore(storeName))

    request.onerror = () => {
      reject(request.error ?? new Error('Could not access local note storage.'))
    }
    transaction.oncomplete = () => resolve(request.result)
    transaction.onerror = () => {
      reject(transaction.error ?? new Error('Could not save your note.'))
    }
    transaction.onabort = () => {
      reject(transaction.error ?? new Error('The note storage request was cancelled.'))
    }
  })
}

export const getNotes = async (): Promise<Note[]> => {
  const notes = await runRequest<Note[]>('readonly', (store) => store.getAll())
  return notes.sort((first, second) => second.updatedAt - first.updatedAt)
}

export const saveNote = (note: Note): Promise<IDBValidKey> =>
  runRequest<IDBValidKey>('readwrite', (store) => store.put(note))

export const deleteNote = (id: string): Promise<undefined> =>
  runRequest<undefined>('readwrite', (store) => store.delete(id))
