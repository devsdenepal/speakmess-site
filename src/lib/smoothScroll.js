export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function scrollTo(target, options = {}) {
  if (typeof window === 'undefined') return
  const reduced = prefersReducedMotion()
  const behavior = reduced || options.immediate ? 'auto' : 'smooth'

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior })
    return
  }

  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return

  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 80)
  window.scrollTo({ top, behavior })
}
