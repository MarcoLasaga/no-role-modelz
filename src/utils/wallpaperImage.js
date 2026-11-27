// Checks a chosen image file and, only if it is huge, shrinks it.
// Nothing here talks to a server: the file is read and processed inside the browser.

export const MAX_FILE_MB = 15
// Used on the hidden file input, so the file picker only shows the allowed kinds.
export const ACCEPT_ATTRIBUTE = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const EXTENSION_TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024
const MAX_STORED_EDGE = 3840 // images with a longer side than this are shrunk to this
const MAX_PIXELS = 50_000_000 // refuse images this large: they can crash a browser tab

const TYPE_MESSAGE = 'Please choose a JPG, JPEG, PNG or WebP image.'

function getExtensionType(fileName) {
  const extension = fileName.split('.').pop()?.toLowerCase()
  return EXTENSION_TYPES[extension] ?? null
}

// Looks at the first bytes of the file to find out what it REALLY is,
// so a renamed file (say a .gif called photo.jpg) is not accepted.
async function detectRealType(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'

  const first = String.fromCharCode(...bytes.slice(0, 4))
  const second = String.fromCharCode(...bytes.slice(8, 12))
  if (first === 'RIFF' && second === 'WEBP') return 'image/webp'

  return null
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('That file could not be read as an image.'))
    image.src = url
  })
}

// Tries WebP first (small files), and falls back to JPEG on browsers that cannot make WebP.
function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (webp) => {
        if (webp && webp.type === 'image/webp') {
          resolve(webp)
          return
        }
        canvas.toBlob(
          (jpeg) => (jpeg ? resolve(jpeg) : reject(new Error('That image could not be processed.'))),
          'image/jpeg',
          0.9,
        )
      },
      'image/webp',
      0.92,
    )
  })
}

// Validates the file and returns { blob, name, width, height, wasResized }.
// Throws an Error with a friendly message if the file is not usable.
export async function prepareWallpaper(file) {
  if (file.size === 0) throw new Error('That file is empty.')
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${MAX_FILE_MB} MB.`)
  }

  // Check the type the browser reports (or the file extension if the browser reports nothing).
  const typeLooksRight =
    ACCEPTED_TYPES.includes(file.type) || (file.type === '' && getExtensionType(file.name) !== null)
  if (!typeLooksRight) throw new Error(TYPE_MESSAGE)

  // Then check what is actually inside the file.
  if (!(await detectRealType(file))) throw new Error(TYPE_MESSAGE)

  const sourceUrl = URL.createObjectURL(file)
  try {
    const image = await loadImage(sourceUrl)
    const width = image.naturalWidth
    const height = image.naturalHeight

    if (width * height > MAX_PIXELS) {
      throw new Error('That image is too large to use as a wallpaper (over 50 megapixels).')
    }

    // Normal-sized images are kept exactly as they are.
    const longEdge = Math.max(width, height)
    if (longEdge <= MAX_STORED_EDGE) {
      return { blob: file, name: file.name, width, height, wasResized: false }
    }

    // Very large images are shrunk, so they do not slow the desktop down.
    const scale = MAX_STORED_EDGE / longEdge
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await canvasToBlob(canvas)
    return { blob, name: file.name, width: canvas.width, height: canvas.height, wasResized: true }
  } finally {
    URL.revokeObjectURL(sourceUrl)
  }
}