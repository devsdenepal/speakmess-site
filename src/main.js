import './style.css'
import { base, header, footer } from './components/layout.js'
import { home, bindHomeInteractions } from './pages/home.js'
import { how, bindHowInteractions } from './pages/how.js'
import { privacy } from './pages/privacy.js'
import { about } from './pages/about.js'
import { ScrollTrigger } from './lib/gsap.js'
import { scrollTo } from './lib/smoothScroll.js'
import { killRouteAnimations } from './lib/animations.js'

const routeMeta = {
  home: {
    title: 'SpeakMess | Your voice stays in the room',
    description: 'Local voice-cloning meeting autopilot. Drafts the next line from your call and speaks it in your voice when you press the key.',
  },
  how: {
    title: 'Signal path | SpeakMess',
    description: 'Trace one sentence from incoming call speech to your virtual microphone in four steps.',
  },
  privacy: {
    title: 'Data zones | SpeakMess',
    description: 'What stays on your machine and what leaves to your model provider for next-line prediction.',
  },
  about: {
    title: 'Project status | SpeakMess',
    description: 'SpeakMess current version and what remains experimental.',
  },
}

function resolvePageFromPath(pathname) {
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const clean = pathname.replace(new RegExp(`^${escaped}`), '').replace(/^\/+|\/+$/g, '')
  if (!clean || clean === 'index.html') return 'home'
  if (clean === 'how-it-works.html' || clean === 'how-it-works') return 'how'
  if (clean === 'privacy.html' || clean === 'privacy') return 'privacy'
  if (clean === 'about.html' || clean === 'about') return 'about'
  return document.body.dataset.page || 'home'
}

function updateDocumentMeta(page) {
  const meta = routeMeta[page] || routeMeta.home
  document.title = meta.title
  const descEl = document.querySelector('meta[name="description"]')
  if (descEl) descEl.setAttribute('content', meta.description)
}

const content = { home, how, privacy, about }
const app = document.querySelector('#app')

function renderPage(page, { hash = '', skipScroll = false } = {}) {
  killRouteAnimations()
  document.body.dataset.page = page
  updateDocumentMeta(page)
  app.innerHTML = `${header(page)}${(content[page] || home)()}${footer()}`

  if (page === 'home') bindHomeInteractions()
  if (page === 'how') bindHowInteractions()

  if (!skipScroll) {
    if (hash) {
      const targetId = hash.slice(1)
      setTimeout(() => {
        const el = document.getElementById(targetId)
        if (el) scrollTo(el, { immediate: true })
        ScrollTrigger.refresh()
      }, 60)
    } else {
      window.scrollTo(0, 0)
    }
  }

  ScrollTrigger.refresh()
}

function navigate(urlString) {
  const url = new URL(urlString, window.location.origin)
  const targetPage = resolvePageFromPath(url.pathname)
  if (url.pathname === window.location.pathname && url.hash) {
    const targetEl = document.getElementById(url.hash.slice(1))
    if (targetEl) scrollTo(targetEl)
    return
  }
  window.history.pushState({ page: targetPage }, '', url.pathname + url.search + url.hash)
  renderPage(targetPage, { hash: url.hash })
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  const anchor = event.target.closest('a[data-link]')
  if (!anchor) return
  if (anchor.target === '_blank' || anchor.hasAttribute('download')) return

  const href = anchor.getAttribute('href')
  if (!href) return

  event.preventDefault()
  const menu = anchor.closest('details.mobile-menu')
  if (menu) menu.removeAttribute('open')
  navigate(anchor.href)
})

window.addEventListener('popstate', () => {
  const page = resolvePageFromPath(window.location.pathname)
  renderPage(page, { hash: window.location.hash })
})

window.addEventListener('load', () => ScrollTrigger.refresh())
renderPage(resolvePageFromPath(window.location.pathname), { hash: window.location.hash, skipScroll: true })
