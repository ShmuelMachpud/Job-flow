export const CV_FILE_TYPES = '.pdf,.doc,.docx'

const MAX_FILE_SIZE = 5 * 1024 * 1024

// Returns null when the file can be uploaded. The server checks it again.
export function getFileProblem(file: File): string | null {
  if (!/\.(pdf|docx?)$/i.test(file.name)) return 'אפשר להעלות רק קובץ PDF או Word'
  if (file.size > MAX_FILE_SIZE) return 'הקובץ גדול מדי. אפשר להעלות עד 5MB'
  return null
}

export function getNameFromFile(file: File): string {
  return file.name.replace(/\.[^.]+$/, '').slice(0, 100)
}
