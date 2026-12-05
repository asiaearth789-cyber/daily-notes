export interface Note {
  id: string
  title: string
  content: string
  tag: string
  updatedAt: number
  image?: Blob
}

export interface NoteDraft {
  title: string
  content: string
  tag: string
  image: Blob | null
}
