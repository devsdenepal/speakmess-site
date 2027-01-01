import { prefersReducedMotion } from './smoothScroll.js'

const activeCanvases = new Set()

export function destroyVoiceCanvases() {
  activeCanvases.forEach((cleanup) => cleanup())
  activeCanvases.clear()
}

export function createVoiceCanvas(canvas, { baseEnergy = 0.22, mode = 'standby' } = {}) {
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const reduced = prefersReducedMotion()
  let rafId = null
  let phase = 0
  let targetEnergy = baseEnergy
  let currentEnergy = baseEnergy
  let currentMode = mode
  let pointerX = 0.5

  const palettes = {
    standby: [
      { color: 'rgba(170, 163, 152, 0.72)', width: 1.75, freq: 0.025, speed: 0.9, amp: 0.28 },
      { color: 'rgba(239, 233, 222, 0.28)', width: 1.25, freq: 0.038, speed: 1.2, amp: 0.18 },
      { color: 'rgba(138, 132, 122, 0.35)', width: 1, freq: 0.017, speed: 0.6, amp: 0.22 },
    ],
    takeover: [
      { color: 'rgba(240, 75, 43, 0.98)', width: 2.25, freq: 0.03, speed: 1.15, amp: 0.38 },
      { color: 'rgba(229, 169, 60, 0.78)', width: 1.75, freq: 0.046, speed: 1.5, amp: 0.28 },
      { color: 'rgba(239, 233, 222, 0.42)', width: 1.25, freq: 0.02, speed: 0.85, amp: 0.22 },
    ],
  }

  const drawFrame = () => {
    const width = canvas.clientWidth || 300
    const height = canvas.clientHeight || 56
    const midY = height / 2
    const energy = currentEnergy * (currentMode === 'takeover' ? 1 : 0.55)

    ctx.clearRect(0, 0, width, height)

    const layers = palettes[currentMode] || palettes.standby
    layers.forEach((layer, idx) => {
      ctx.beginPath()
      ctx.lineWidth = layer.width
      ctx.strokeStyle = layer.color

      for (let x = 0; x <= width; x += 3) {
        const normX = x / width
        const envelope = Math.sin(normX * Math.PI)
        const focus = Math.exp(-Math.pow((normX - pointerX) * 2.4, 2)) * 0.3 + 0.7
        const wave =
          Math.sin(x * layer.freq + phase * layer.speed + idx * 1.1) *
          Math.cos(x * 0.011 - phase * 0.5)
        const y = midY + wave * height * layer.amp * energy * envelope * focus
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    })
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.floor(rect.width * dpr))
    canvas.height = Math.max(1, Math.floor(rect.height * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (rafId == null) drawFrame()
  }

  const tick = () => {
    rafId = null
    const diff = targetEnergy - currentEnergy
    currentEnergy += diff * 0.09
    if (Math.abs(diff) < 0.004) currentEnergy = targetEnergy
    phase += 0.035 + currentEnergy * 0.075
    drawFrame()

    const settled = currentMode !== 'takeover' && Math.abs(targetEnergy - currentEnergy) < 0.004
    if (!settled) {
      rafId = requestAnimationFrame(tick)
    }
  }

  const ensureLoop = () => {
    if (reduced) {
      currentEnergy = targetEnergy
      drawFrame()
      return
    }
    const settled = currentMode !== 'takeover' && Math.abs(targetEnergy - currentEnergy) < 0.004
    if (rafId == null && !settled) {
      rafId = requestAnimationFrame(tick)
    }
  }

  resize()
  window.addEventListener('resize', resize)

  const cleanup = () => {
    if (rafId != null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    window.removeEventListener('resize', resize)
  }
  activeCanvases.add(cleanup)

  return {
    setMode(nextMode) {
      currentMode = nextMode === 'takeover' ? 'takeover' : 'standby'
      ensureLoop()
    },
    setEnergy(val) {
      targetEnergy = Math.max(0.08, Math.min(1.15, val))
      ensureLoop()
    },
    setPointer(nx) {
      pointerX = Math.max(0.1, Math.min(0.9, nx))
    },
    scrub(progress) {
      const p = Math.max(0, Math.min(1, progress))
      currentMode = 'standby'
      currentEnergy = baseEnergy + p * 0.85
      targetEnergy = currentEnergy
      phase = p * 7.5
      drawFrame()
    },
    reset() {
      currentMode = 'standby'
      targetEnergy = baseEnergy
      ensureLoop()
    },
    destroy() {
      cleanup()
      activeCanvases.delete(cleanup)
    },
  }
}
