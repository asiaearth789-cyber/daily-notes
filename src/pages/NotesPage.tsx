import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Calculator as CalculatorIcon,
  FileText,
  Image,
  Moon,
  NotebookPen,
  Plus,
  Search,
  Sun,
} from 'lucide-react'
import CalculatorWindow from '../components/CalculatorWindow'
import CalculatorWidget from '../components/CalculatorWidget'
import NoteEditor from '../components/NoteEditor'
import { deleteNote, getNotes, saveNote } from '../data/notesStorage'
import type { Note, NoteDraft } from '../types/note'

interface NotesPageProps {
  isDark: boolean
  onThemeToggle: () => void
}

const emptyDraft: NoteDraft = {
  title: '',
  content: '',
  tag: '',
  image: null,
}

const toDraft = (note: Note): NoteDraft => ({
  title: note.title,
  content: note.content,
  tag: note.tag,
  image: note.image ?? null,
})

const formatNoteDate = (timestamp: number): string => {
  const date = new Date(timestamp)
  const today = new Date()
  const sameDay =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()

  return sameDay
    ? date.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.'

function NotesPage({ isDark, onThemeToggle }: NotesPageProps) {
  const [notes, setNotes] = useState<Note[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<NoteDraft>(emptyDraft)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const calculatorToggleRef = useRef<HTMLButtonElement>(null)

  const selectedNote = notes.find((note) => note.id === selectedId) ?? null
  const isDirty = selectedNote
    ? selectedNote.title !== draft.title ||
      selectedNote.content !== draft.content ||
      selectedNote.tag !== draft.tag ||
      (selectedNote.image ?? null) !== draft.image
    : Boolean(draft.title.trim() || draft.content.trim() || draft.tag.trim() || draft.image)

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return notes
    return notes.filter((note) =>
      `${note.title} ${note.content} ${note.tag}`.toLocaleLowerCase().includes(query),
    )
  }, [notes, search])

  useEffect(() => {
    let isMounted = true

    const loadNotes = async () => {
      try {
        const savedNotes = await getNotes()
        if (!isMounted) return
        setNotes(savedNotes)
        if (savedNotes[0]) {
          setSelectedId(savedNotes[0].id)
          setDraft(toDraft(savedNotes[0]))
        }
      } catch (loadError) {
        if (isMounted) setError(`Could not load your notes: ${errorMessage(loadError)}`)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadNotes()
    return () => {
      isMounted = false
    }
  }, [])

  const confirmDiscard = (): boolean =>
    !isDirty || window.confirm('Discard your unsaved changes?')

  const startNewNote = () => {
    if (!confirmDiscard()) return
    setSelectedId(null)
    setDraft(emptyDraft)
    setError(null)
  }

  const selectNote = (note: Note) => {
    if (note.id === selectedId || !confirmDiscard()) return
    setSelectedId(note.id)
    setDraft(toDraft(note))
    setError(null)
  }

  const updateDraft = (nextDraft: NoteDraft) => {
    setDraft(nextDraft)
    setError(null)
  }

  const uploadImage = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file to attach.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Images must be 8 MB or smaller.')
      return
    }
    setDraft((current) => ({ ...current, image: file }))
    setError(null)
  }

  const handleSave = async () => {
    if (!draft.title.trim()) {
      setError('Add a title before saving your note.')
      return
    }

    const note: Note = {
      id: selectedNote?.id ?? crypto.randomUUID(),
      title: draft.title.trim(),
      content: draft.content,
      tag: draft.tag.trim() || 'Personal',
      updatedAt: Date.now(),
      ...(draft.image ? { image: draft.image } : {}),
    }

    setIsSaving(true)
    setError(null)
    try {
      await saveNote(note)
      setNotes((current) =>
        [note, ...current.filter((savedNote) => savedNote.id !== note.id)].sort(
          (first, second) => second.updatedAt - first.updatedAt,
        ),
      )
      setSelectedId(note.id)
      setDraft(toDraft(note))
    } catch (saveError) {
      setError(`Could not save your note: ${errorMessage(saveError)}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedNote || !window.confirm(`Delete "${selectedNote.title}"? This cannot be undone.`)) {
      return
    }

    setError(null)
    try {
      await deleteNote(selectedNote.id)
      const remainingNotes = notes.filter((note) => note.id !== selectedNote.id)
      setNotes(remainingNotes)
      setSelectedId(remainingNotes[0]?.id ?? null)
      setDraft(remainingNotes[0] ? toDraft(remainingNotes[0]) : emptyDraft)
    } catch (deleteError) {
      setError(`Could not delete your note: ${errorMessage(deleteError)}`)
    }
  }

  const closeCalculator = () => {
    setIsCalculatorOpen(false)
    window.requestAnimationFrame(() => calculatorToggleRef.current?.focus())
  }

  return (
    <div className="notes-layout">
      <aside className="notes-sidebar" aria-label="Notes navigation">
        <a className="notes-brand" href="/" aria-label="Noted home">
          <span className="notes-brand-mark">
            <NotebookPen size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span>noted<span className="brand-period">.</span></span>
        </a>

        <button className="new-note-button" type="button" onClick={startNewNote}>
          <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
          <span>New note</span>
        </button>

        <label className="search-box">
          <Search size={16} strokeWidth={1.8} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search your notes"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            aria-label="Search notes"
          />
          {search && (
            <span className="search-count">{visibleNotes.length}</span>
          )}
        </label>

        <div className="notes-list-heading">
          <span>YOUR NOTES</span>
          <span>{notes.length}</span>
        </div>

        <div className="notes-list" aria-label="Your notes">
          {visibleNotes.length ? (
            visibleNotes.map((note) => (
              <button
                className={`note-list-item${note.id === selectedId ? ' is-selected' : ''}`}
                key={note.id}
                type="button"
                onClick={() => selectNote(note)}
                aria-current={note.id === selectedId ? 'page' : undefined}
              >
                <span className="note-list-item-top">
                  <span className="note-list-title">{note.title}</span>
                  <span className="note-list-date">{formatNoteDate(note.updatedAt)}</span>
                </span>
                <span className="note-list-preview">
                  {note.content.trim() || 'No extra details'}
                </span>
                <span className="note-list-item-bottom">
                  <span className="note-list-tag">{note.tag || 'Personal'}</span>
                  {note.image && (
                    <span className="note-image-indicator" title="Has an image">
                      <Image size={13} aria-label="Has an image" />
                    </span>
                  )}
                </span>
              </button>
            ))
          ) : (
            <div className="notes-list-empty">
              <FileText size={20} strokeWidth={1.6} aria-hidden="true" />
              <span>{search ? 'No matching notes' : 'No notes yet'}</span>
              {!search && (
                <button type="button" onClick={startNewNote}>
                  Create your first note
                </button>
              )}
            </div>
          )}
        </div>

        <div className="sidebar-footnote">
          <span className="storage-indicator" aria-hidden="true" />
          <span>Private notes, saved on this device</span>
        </div>
      </aside>

      <main className="notes-main">
        <header className="workspace-header">
          <div className="workspace-heading">
            <p className="workspace-eyebrow">YOUR PERSONAL SPACE</p>
            <h1>Your space for everything<span>.</span></h1>
            <p className="workspace-subtitle">
              Save notes, images, track daily expenses, and calculate your spending.
            </p>
          </div>
          <div className="workspace-actions">
            <span className="workspace-date">
              {new Intl.DateTimeFormat('en', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              }).format(new Date())}
            </span>
            <button
              ref={calculatorToggleRef}
              className={`calculator-toggle${isCalculatorOpen ? ' is-active' : ''}`}
              type="button"
              onClick={() => setIsCalculatorOpen((isOpen) => !isOpen)}
              aria-label={isCalculatorOpen ? 'Close calculator' : 'Open calculator'}
              aria-expanded={isCalculatorOpen}
              aria-controls="calculator-window"
              title="Calculator"
            >
              <CalculatorIcon size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              className="theme-toggle"
              type="button"
              onClick={onThemeToggle}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
            >
              {isDark ? (
                <Sun size={18} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <CalculatorWindow
          isOpen={isCalculatorOpen}
          onClose={closeCalculator}
        >
          <CalculatorWidget onClose={closeCalculator} />
        </CalculatorWindow>

        <div className="editor-area">
          {isLoading ? (
            <div className="editor-loading" role="status">Loading your notes…</div>
          ) : (
            <NoteEditor
              note={selectedNote}
              draft={draft}
              isDirty={isDirty}
              isSaving={isSaving}
              error={error}
              onDraftChange={updateDraft}
              onSave={handleSave}
              onDelete={handleDelete}
              onUploadImage={uploadImage}
              onRemoveImage={() => setDraft((current) => ({ ...current, image: null }))}
            />
          )}
          <p className="editor-caption">
            Your ideas are yours. Notes and images stay in this browser.
          </p>
        </div>
      </main>
    </div>
  )
}

export default NotesPage
