import { useEffect, useRef } from 'react'
import type { ChangeEvent } from 'react'
import {
  ImagePlus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import type { Note, NoteDraft } from '../types/note'

interface NoteEditorProps {
  note: Note | null
  draft: NoteDraft
  isDirty: boolean
  isSaving: boolean
  error: string | null
  onDraftChange: (draft: NoteDraft) => void
  onSave: () => void
  onDelete: () => void
  onUploadImage: (file: File) => void
  onRemoveImage: () => void
}

function AttachedImage({ image }: { image: Blob }) {
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(image)
    const imageElement = imageRef.current
    if (imageElement) imageElement.src = url

    return () => {
      imageElement?.removeAttribute('src')
      URL.revokeObjectURL(url)
    }
  }, [image])

  return <img ref={imageRef} className="image-preview" alt="Attached to this note" />
}

const formatUpdatedAt = (timestamp: number): string =>
  new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(timestamp)

function NoteEditor({
  note,
  draft,
  isDirty,
  isSaving,
  error,
  onDraftChange,
  onSave,
  onDelete,
  onUploadImage,
  onRemoveImage,
}: NoteEditorProps) {
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    if (file) onUploadImage(file)
    event.currentTarget.value = ''
  }

  return (
    <form
      className="editor-card"
      onSubmit={(event) => {
        event.preventDefault()
        onSave()
      }}
    >
      <div className="editor-meta">
        <span className="editor-kicker">{note ? 'EDITING NOTE' : 'NEW NOTE'}</span>
        <span className={`save-status${isDirty ? ' is-unsaved' : ''}`}>
          <span className="save-status-dot" />
          {isSaving
            ? 'Saving…'
            : isDirty
              ? 'Unsaved changes'
              : note
                ? 'Saved on this device'
                : 'Ready when you are'}
        </span>
      </div>

      <label className="field-label" htmlFor="note-title">
        Title
      </label>
      <input
        id="note-title"
        className="note-title-input"
        type="text"
        maxLength={120}
        placeholder="Give your note a title"
        value={draft.title}
        onChange={(event) =>
          onDraftChange({ ...draft, title: event.currentTarget.value })
        }
      />

      <label className="field-label tag-label" htmlFor="note-tag">
        Category
      </label>
      <input
        id="note-tag"
        className="note-tag-input"
        type="text"
        maxLength={32}
        placeholder="Personal"
        value={draft.tag}
        onChange={(event) =>
          onDraftChange({ ...draft, tag: event.currentTarget.value })
        }
      />

      <label className="field-label content-label" htmlFor="note-content">
        Your note
      </label>
      <textarea
        id="note-content"
        className="note-content-input"
        placeholder="Start writing here…"
        value={draft.content}
        onChange={(event) =>
          onDraftChange({ ...draft, content: event.currentTarget.value })
        }
      />

      {draft.image && (
        <div className="image-preview-wrap">
          <AttachedImage image={draft.image} />
          <button
            className="remove-image-button"
            type="button"
            onClick={onRemoveImage}
            aria-label="Remove attached image"
            title="Remove image"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="editor-footer">
        <div className="editor-tools">
          <label className="attach-image-button">
            <ImagePlus size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>{draft.image ? 'Change image' : 'Add image'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              aria-label="Upload an image"
            />
          </label>
          {note && (
            <span className="last-edited">
              Last edited {formatUpdatedAt(note.updatedAt)}
            </span>
          )}
        </div>
        <div className="editor-actions">
          {note && (
            <button
              className="delete-note-button"
              type="button"
              onClick={onDelete}
              aria-label="Delete note"
              title="Delete note"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          )}
          <button
            className="save-note-button"
            type="submit"
            disabled={!isDirty || isSaving || !draft.title.trim()}
          >
            <Save size={16} strokeWidth={1.9} aria-hidden="true" />
            {isSaving ? 'Saving…' : 'Save note'}
          </button>
        </div>
      </div>

      {error && (
        <p className="editor-error" role="alert">
          {error}
        </p>
      )}
      {!draft.title.trim() && isDirty && (
        <p className="editor-hint">Add a title to save this note.</p>
      )}
    </form>
  )
}

export default NoteEditor
