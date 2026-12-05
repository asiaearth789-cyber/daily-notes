import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
} from 'react'
import { Calculator, Maximize2, Minimize2, Minus, Plus, X } from 'lucide-react'

interface CalculatorWindowProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
}

interface WindowBounds {
  left: number
  top: number
  width: number
  height: number
}

interface DragState {
  pointerId: number
  offsetX: number
  offsetY: number
  width: number
  height: number
}

const clampBounds = (bounds: WindowBounds): WindowBounds => {
  const width = Math.min(bounds.width, window.innerWidth)
  const height = Math.min(bounds.height, window.innerHeight)

  return {
    left: Math.max(0, Math.min(bounds.left, window.innerWidth - width)),
    top: Math.max(0, Math.min(bounds.top, window.innerHeight - height)),
    width,
    height,
  }
}

function CalculatorWindow({
  isOpen,
  onClose,
  children,
}: CalculatorWindowProps) {
  const [bounds, setBounds] = useState<WindowBounds | null>(null)
  const [restoreBounds, setRestoreBounds] = useState<WindowBounds | null>(null)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isMaximized, setIsMaximized] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const windowRef = useRef<HTMLElement>(null)
  const dragStateRef = useRef<DragState | null>(null)

  const focusCalculator = useCallback(() => {
    window.requestAnimationFrame(() => {
      windowRef.current
        ?.querySelector<HTMLElement>('.calculator-content')
        ?.focus()
    })
  }, [])

  useEffect(() => {
    const handleResize = () => {
      setBounds((current) => current ? clampBounds(current) : null)
      setRestoreBounds((current) => current ? clampBounds(current) : null)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (isOpen && !isMinimized) focusCalculator()
  }, [focusCalculator, isOpen, isMinimized])

  const getCurrentBounds = (): WindowBounds | null => {
    if (bounds) return bounds
    const rectangle = windowRef.current?.getBoundingClientRect()
    if (!rectangle) return null
    return {
      left: rectangle.left,
      top: rectangle.top,
      width: rectangle.width,
      height: rectangle.height,
    }
  }

  const toggleMinimize = () => {
    if (isMinimized) {
      setIsMinimized(false)
      focusCalculator()
      return
    }

    if (isMaximized) {
      setIsMaximized(false)
      if (restoreBounds) setBounds(restoreBounds)
      setRestoreBounds(null)
    } else {
      const currentBounds = getCurrentBounds()
      if (currentBounds) setBounds(currentBounds)
    }
    setIsMinimized(true)
  }

  const toggleMaximize = () => {
    if (isMaximized) {
      setIsMaximized(false)
      if (restoreBounds) setBounds(clampBounds(restoreBounds))
      setRestoreBounds(null)
      focusCalculator()
      return
    }

    const currentBounds = isMinimized && bounds ? bounds : getCurrentBounds()
    if (currentBounds) {
      setRestoreBounds(currentBounds)
      setBounds(currentBounds)
    }
    setIsMinimized(false)
    setIsMaximized(true)
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (isMaximized) return
    if (event.target instanceof Element && event.target.closest('button')) return

    const rectangle = windowRef.current?.getBoundingClientRect()
    if (!rectangle) return

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rectangle.left,
      offsetY: event.clientY - rectangle.top,
      width: rectangle.width,
      height: rectangle.height,
    }
    setBounds({
      left: rectangle.left,
      top: rectangle.top,
      width: rectangle.width,
      height: rectangle.height,
    })
    setIsDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const dragState = dragStateRef.current
    if (!dragState || dragState.pointerId !== event.pointerId) return

    setBounds(clampBounds({
      left: event.clientX - dragState.offsetX,
      top: event.clientY - dragState.offsetY,
      width: dragState.width,
      height: dragState.height,
    }))
  }

  const endDrag = (event: PointerEvent<HTMLElement>) => {
    if (dragStateRef.current?.pointerId !== event.pointerId) return
    dragStateRef.current = null
    setIsDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleTitlebarKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (
      isMaximized ||
      !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key) ||
      (event.target instanceof Element && event.target.closest('button'))
    ) {
      return
    }

    event.preventDefault()
    const currentBounds = getCurrentBounds()
    if (!currentBounds) return

    const movement = 24
    const offsets =
      event.key === 'ArrowLeft'
        ? { left: -movement, top: 0 }
        : event.key === 'ArrowRight'
          ? { left: movement, top: 0 }
          : event.key === 'ArrowUp'
            ? { left: 0, top: -movement }
            : { left: 0, top: movement }

    setBounds(clampBounds({
      ...currentBounds,
      left: currentBounds.left + offsets.left,
      top: currentBounds.top + offsets.top,
    }))
  }

  const windowStyle: CSSProperties = isMaximized
    ? {}
    : bounds
      ? {
          left: bounds.left,
          top: bounds.top,
          right: 'auto',
          width: isMinimized ? undefined : bounds.width,
          height: isMinimized ? undefined : bounds.height,
        }
      : {}

  return (
    <section
      ref={windowRef}
      id="calculator-window"
      className={[
        'calculator-window',
        isMinimized ? 'is-minimized' : '',
        isMaximized ? 'is-maximized' : '',
        isDragging ? 'is-dragging' : '',
      ].filter(Boolean).join(' ')}
      style={{ ...windowStyle, display: isOpen ? 'flex' : 'none' }}
      role="dialog"
      aria-modal="false"
      aria-labelledby="calculator-window-title"
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <header
        className="calculator-window-titlebar"
        aria-label="Calculator title bar. Use arrow keys to move."
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => {
          dragStateRef.current = null
          setIsDragging(false)
        }}
        onKeyDown={handleTitlebarKeyDown}
      >
        <div className="calculator-window-brand">
          <Calculator size={17} strokeWidth={1.9} aria-hidden="true" />
          <h2 id="calculator-window-title">Calculator</h2>
        </div>
        <div className="calculator-window-controls">
          <button
            className="calculator-window-control"
            type="button"
            onClick={toggleMinimize}
            aria-label={isMinimized ? 'Restore calculator' : 'Minimize calculator'}
            title={isMinimized ? 'Restore' : 'Minimize'}
          >
            {isMinimized ? (
              <Plus size={15} aria-hidden="true" />
            ) : (
              <Minus size={15} aria-hidden="true" />
            )}
          </button>
          <button
            className="calculator-window-control"
            type="button"
            onClick={toggleMaximize}
            aria-label={isMaximized ? 'Restore calculator size' : 'Maximize calculator'}
            aria-pressed={isMaximized}
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            {isMaximized ? (
              <Minimize2 size={14} aria-hidden="true" />
            ) : (
              <Maximize2 size={14} aria-hidden="true" />
            )}
          </button>
          <button
            className="calculator-window-control close"
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            title="Close"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div
        className="calculator-window-body"
        aria-hidden={isMinimized}
        inert={isMinimized}
      >
        {children}
      </div>
    </section>
  )
}

export default CalculatorWindow
