import { gsap, ScrollTrigger } from './gsap.js'
import { prefersReducedMotion } from './smoothScroll.js'
import { destroyVoiceCanvases } from './voiceCanvas.js'

const UI_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
let previewTimeline = null
let routeCleanups = []

export function stopVoicePreview() {
  if (previewTimeline) {
    previewTimeline.kill()
    previewTimeline = null
  }
}

export function killRouteAnimations() {
  stopVoicePreview()
  destroyVoiceCanvases()
  routeCleanups.forEach((cleanup) => cleanup())
  routeCleanups = []
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
  gsap.killTweensOf('[data-patch-cable], [data-word], [data-rail-track]')
}

export function animateScenarioSwap(container) {
  if (prefersReducedMotion() || !container) return
  container.animate([{ opacity: 0.65 }, { opacity: 1 }], { duration: 160, easing: UI_EASE })
}

export function initPatchBay({ bay, cable, modules }) {
  if (!bay || !cable || !modules.length) return

  if (prefersReducedMotion()) {
    cable.style.transform = 'scaleY(1)'
    modules.forEach((mod) => mod.classList.add('is-lit'))
    return
  }

  gsap.fromTo(
    cable,
    { scaleY: 0 },
    {
      scaleY: 1,
      transformOrigin: 'top center',
      ease: 'none',
      scrollTrigger: {
        trigger: bay,
        start: 'top 60%',
        end: 'bottom 72%',
        scrub: 0.35,
        onUpdate: (self) => {
          const litCount = Math.max(1, Math.ceil(self.progress * modules.length))
          modules.forEach((mod, idx) => {
            mod.classList.toggle('is-lit', idx < litCount)
          })
        },
      },
    }
  )

  ScrollTrigger.refresh()
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

export function initRail({ section, pin, viewport, track, cards, prevBtn, nextBtn, counter, bar }) {
  if (!section || !pin || !viewport || !track || !cards.length) return

  const total = cards.length
  const stage = pin || viewport
  let currentIndex = 0
  let goToDesktop = null
  let desktopTrigger = null

  const renderUI = (index, progress) => {
    currentIndex = Math.max(0, Math.min(total - 1, index))
    if (counter) counter.textContent = `${pad2(currentIndex + 1)} / ${pad2(total)}`
    if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`
    cards.forEach((card, idx) => {
      card.classList.toggle('is-current', idx === currentIndex)
    })
  }

  const getDistance = () => {
    const style = getComputedStyle(viewport)
    const padLeft = parseFloat(style.paddingLeft) || 0
    const padRight = parseFloat(style.paddingRight) || 0
    return Math.max(0, track.scrollWidth - (viewport.clientWidth - padLeft - padRight))
  }

  const mm = gsap.matchMedia()
  mm.add('(min-width: 901px)', () => {
    if (prefersReducedMotion()) return
    const distance = getDistance()
    if (distance <= 0) return

    const tween = gsap.to(track, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: stage,
        start: 'top 88px',
        end: () => `+=${Math.max(640, getDistance() * 1.4)}`,
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const index = Math.round(self.progress * (total - 1))
          renderUI(index, self.progress)
        },
      },
    })

    desktopTrigger = tween.scrollTrigger
    goToDesktop = (index) => {
      if (!desktopTrigger) return
      const clamped = Math.max(0, Math.min(total - 1, index))
      const progress = total > 1 ? clamped / (total - 1) : 0
      const top = desktopTrigger.start + (desktopTrigger.end - desktopTrigger.start) * progress
      window.scrollTo({ top, behavior: 'smooth' })
    }

    renderUI(0, 0)

    return () => {
      goToDesktop = null
      desktopTrigger = null
      gsap.set(track, { clearProps: 'transform' })
    }
  })

  const onViewportScroll = () => {
    if (goToDesktop) return
    const maxScroll = viewport.scrollWidth - viewport.clientWidth
    if (maxScroll <= 0) {
      renderUI(0, 1)
      return
    }
    const progress = viewport.scrollLeft / maxScroll
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0
    const stride = cards[0].getBoundingClientRect().width + gap
    const index = Math.round(viewport.scrollLeft / stride)
    renderUI(Math.max(0, Math.min(total - 1, index)), progress)
  }

  const scrollToCard = (index) => {
    const clamped = Math.max(0, Math.min(total - 1, index))
    const card = cards[clamped]
    if (!card) return
    const style = getComputedStyle(viewport)
    const padLeft = parseFloat(style.paddingLeft) || 0
    const delta = card.getBoundingClientRect().left - viewport.getBoundingClientRect().left - padLeft
    viewport.scrollTo({ left: viewport.scrollLeft + delta, behavior: 'smooth' })
  }

  const handlePrev = () => {
    if (goToDesktop) goToDesktop(currentIndex - 1)
    else scrollToCard(currentIndex - 1)
  }
  const handleNext = () => {
    if (goToDesktop) goToDesktop(currentIndex + 1)
    else scrollToCard(currentIndex + 1)
  }

  prevBtn?.addEventListener('click', handlePrev)
  nextBtn?.addEventListener('click', handleNext)
  viewport.addEventListener('scroll', onViewportScroll, { passive: true })

  renderUI(0, 0)

  routeCleanups.push(() => {
    prevBtn?.removeEventListener('click', handlePrev)
    nextBtn?.removeEventListener('click', handleNext)
    viewport.removeEventListener('scroll', onViewportScroll)
    mm.revert()
  })
}

export function animateVoicePreview({ button, statusEl, progressEl, wordsContainer, canvasCtrl, onState }) {
  if (!button || !statusEl || !progressEl) return

  stopVoicePreview()

  const words = wordsContainer ? Array.from(wordsContainer.querySelectorAll('[data-word]')) : []

  if (prefersReducedMotion()) {
    statusEl.textContent = 'Sent to virtual mic'
    progressEl.style.transform = 'scaleX(1)'
    progressEl.style.opacity = '0.2'
    words.forEach((word) => word.classList.add('is-spoken'))
    onState?.('done')
    return
  }

  words.forEach((word) => word.classList.remove('is-spoken'))
  button.disabled = true
  statusEl.textContent = 'Speaking to virtual mic'
  canvasCtrl?.setMode('takeover')
  canvasCtrl?.setEnergy(0.95)
  onState?.('speaking')

  const totalDuration = Math.max(1.2, words.length * 0.11)

  previewTimeline = gsap.timeline({
    onComplete: () => {
      previewTimeline = null
      canvasCtrl?.reset()
      statusEl.textContent = 'Delivered'
      button.disabled = false
      onState?.('done')
    },
  })

  previewTimeline.fromTo(
    progressEl,
    { scaleX: 0, opacity: 1 },
    { scaleX: 1, duration: totalDuration, ease: 'none', transformOrigin: 'left center' },
    0
  )

  if (words.length) {
    const step = totalDuration / words.length
    words.forEach((word, idx) => {
      previewTimeline.call(() => word.classList.add('is-spoken'), null, idx * step)
    })
  }

  previewTimeline.to(progressEl, { opacity: 0.2, duration: 0.3 })
}
