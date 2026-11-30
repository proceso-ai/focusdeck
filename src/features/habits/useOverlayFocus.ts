import { useEffect, useRef, type KeyboardEvent } from 'react'
import { registerOverlay } from '../../lib/overlayStack'

/**
 * For an opened habit that covers the page: focus moves to its close button,
 * Escape and the Android back button close it, and focus returns afterwards.
 * `onClose` must keep the same identity between renders.
 */
export function useOverlayFocus(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement
    ref.current?.querySelector('button')?.focus()
    const unregister = registerOverlay(() => {
      onClose()
      return true
    })
    return () => {
      unregister()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [onClose])

  // Close is the only control inside, so Tab stays on it.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab') event.preventDefault()
  }

  return { ref, onKeyDown }
}
