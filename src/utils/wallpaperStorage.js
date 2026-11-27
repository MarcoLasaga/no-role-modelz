// Saves the visitor's wallpaper image in IndexedDB, the browser's built-in file-like storage.
// It can hold large images (LocalStorage cannot) and the image never leaves the browser.
//
// Every function returns a Promise and REJECTS if the browser does not allow IndexedDB
// (for example in some private windows). Callers should catch that and carry on.

const DATABASE_NAME = 'portfolio-os'
const STORE_NAME = 'wallpapers'
const RECORD_KEY = 'custom'

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }
    const request = window.indexedDB.open(DATABASE_NAME, 1)
    // First time only: create the "drawer" where the wallpaper is kept.
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// Opens the database, runs one operation, and closes it again.
async function runOperation(mode, operation) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode)
    const request = operation(transaction.objectStore(STORE_NAME))
    transaction.oncomplete = () => {
      database.close()
      resolve(request.result)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error)
    }
  })
}

// record = { blob, name, savedAt }
export const saveWallpaper = (record) => runOperation('readwrite', (store) => store.put(record, RECORD_KEY))
export const loadWallpaper = () => runOperation('readonly', (store) => store.get(RECORD_KEY))
export const deleteWallpaper = () => runOperation('readwrite', (store) => store.delete(RECORD_KEY))