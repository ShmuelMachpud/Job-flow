export interface Cv {
  id: number
  name: string
  fileName: string
  // YYYY-MM-DD
  uploadedDate: string
}

export interface NewCvInput {
  name: string
  file: File
}

// The CV that was sent. removed means that it is no longer in the list, but its file can still be opened.
export interface PickedCv {
  id: number
  name: string
  removed: boolean
}
