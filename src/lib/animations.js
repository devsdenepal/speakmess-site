import { gsap, ScrollTrigger } from './gsap.js'
import { prefersReducedMotion } from './smoothScroll.js'

const EASE = 'power3.out'
let previewTimeline = null

export function killRouteAnimations() {
  if (previewTimeline) {
    previewTimeline.kill()
    previewTimeline = null
  }
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
  gsap.killTweensOf('[data-animate], [data-animate-item], [data-parallax], [data-progress-rail], [data-signal-line]')
}

export function animateRouteIn() {
  if (prefersReducedMotion()) return

  const heroItems = gsap.utils.toArray('[data-animate="hero"]')
  if (heroItems.length) {
    gsap.fromTo(
      heroItems,
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: EASE,
        stagger: 0.07,
        clearProps: 'transform,opacity',
      }
    )
  }

  gsap.utils.toArray('[data-animate="reveal"]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: EASE,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      }
    )
  })

  gsap.utils.toArray('[data-animate="stage"]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: EASE,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      }
    )
  })

  gsap.utils.toArray('[data-animate="stagger-group"]').forEach((group) => {
    const items = group.querySelectorAll('[data-animate-item]')
    if (!items.length) return
    gsap.fromTo(
      items,
      { opacity: 0, y: 20, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        ease: EASE,
        stagger: 0.08,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true,
        },
      }
    )
  })

  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const shift = Number(el.dataset.parallax) || -18
    gsap.fromTo(
      el,
      { y: -shift * 0.5 },
      {
        y: shift,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    )
  })

  gsap.utils.toArray('[data-progress-rail]').forEach((rail) => {
    const container = rail.closest('section') || rail.parentElement
    gsap.fromTo(
      rail,
      { scaleY: 0 },
      {
        scaleY: 1,
        transformOrigin: 'top center',
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top 70%',
          end: 'bottom 65%',
          scrub: 0.4,
        },
      }
    )
  })

  gsap.utils.toArray('[data-signal-line]').forEach((line) => {
    gsap.fromTo(
      line,
      { scaleX: 0 },
      {
        scaleX: 1,
        transformOrigin: 'left center',
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: line.closest('section') || line,
          start: 'top 80%',
          once: true,
        },
      }
    )
  })

  ScrollTrigger.refresh()
}

export function animateScenarioSwap(container) {
  if (prefersReducedMotion() || !container) return
  gsap.fromTo(
    container,
    { opacity: 0.3, y: 10 },
    { opacity: 1, y: 0, duration: 0.3, ease: EASE, clearProps: 'transform,opacity' }
  )
}

export function animateVoicePreview({ button, statusEl, progressEl, barsEl }) {
  if (!button || !statusEl || !progressEl) return

  if (previewTimeline) {
    previewTimeline.kill()
    previewTimeline = null
  }

  if (prefersReducedMotion()) {
    statusEl.textContent = 'Sent to virtual mic'
    progressEl.style.transform = 'scaleX(1)'
    return
  }

  button.disabled = true
  statusEl.textContent = 'Speaking to virtual mic...'
  barsEl?.classList.add('is-speaking')

  previewTimeline = gsap.timeline({
    onComplete: () => {
      barsEl?.classList.remove('is-speaking')
      statusEl.textContent = 'Delivered to call'
      button.disabled = false
    },
  })

  previewTimeline
    .fromTo(
      progressEl,
      { scaleX: 0, opacity: 1 },
      { scaleX: 1, duration: 1.8, ease: 'power1.inOut', transformOrigin: 'left center' }
    )
    .to(progressEl, { opacity: 0.25, duration: 0.35 })
}
