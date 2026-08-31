import { createContext, useCallback, useContext, useRef, useState } from 'react'
import gsap from 'gsap'

const ToastContext = createContext(null)

const DEFAULT_DURATION = 3400

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const containerRef = useRef(null)

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (message, { type = 'default', duration = DEFAULT_DURATION } = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      const toast = { id, message, type }
      setToasts((prev) => [...prev, toast])
      window.setTimeout(() => dismiss(id), duration)
      return id
    },
    [dismiss]
  )

  const value = { addToast }

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        ref={containerRef}
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, onDismiss }) {
  const ref = useRef(null)

  // Animate the toast in from the bottom. We set the initial state via CSS
  // (opacity/transform) and use GSAP only for the enter so it feels more
  // intentional than a plain class transition.
  useCallback(() => {
    gsap.fromTo(
      ref.current,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }
    )
  }, [])

  // Use a layout effect-ish approach: run the enter animation once when the
  // item mounts. We keep it simple via a ref flag so StrictMode double-mount
  // doesn't double-animate.
  const animated = useRef(false)
  if (!animated.current && ref.current) {
    animated.current = true
    gsap.fromTo(
      ref.current,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' }
    )
  }

  return (
    <div
      ref={ref}
      onClick={() => onDismiss(toast.id)}
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto flex w-full max-w-sm cursor-pointer items-center gap-3 rounded border px-4 py-3 text-sm shadow-lg backdrop-blur ${
        toast.type === 'error'
          ? 'border-red-400/40 bg-ink/95 text-red-200'
          : toast.type === 'success'
            ? 'border-gold/50 bg-ink/95 text-bone'
            : 'border-line bg-ink/95 text-bone'
      }`}
    >
      <span
        className={`flex h-2 w-2 flex-shrink-0 rounded-full ${
          toast.type === 'error' ? 'bg-red-400' : toast.type === 'success' ? 'bg-gold' : 'bg-bone/40'
        }`}
      />
      <span className="flex-1">{toast.message}</span>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onDismiss(toast.id)
        }}
        className="text-bone/50 hover:text-bone"
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
