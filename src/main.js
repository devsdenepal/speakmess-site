import './style.css'
import heroVoiceDark from './assets/hero-voice-dark.jpg'
import appServiceStartup from './assets/app-service-startup.png'
import appVoiceSetup from './assets/app-voice-setup.png'
import { ScrollTrigger } from './lib/gsap.js'
import { initSmoothScroll, getLenis, scrollTo } from './lib/smoothScroll.js'
import { animateRouteIn, animateScenarioSwap, animateVoicePreview, killRouteAnimations } from './lib/animations.js'

const base = import.meta.env.BASE_URL
const paths = {
  home: `${base}`,
  how: `${base}how-it-works.html`,
  privacy: `${base}privacy.html`,
  about: `${base}about.html`
}

const routeMeta = {
  home: {
    title: 'SpeakMess | Keep your voice in the room',
    description: 'Local voice-cloning meeting autopilot. Live transcript to your cloned voice.'
  },
  how: {
    title: 'How it works | SpeakMess',
    description: 'Capture context, draft a reply, clone your voice, and route audio to a virtual mic.'
  },
  privacy: {
    title: 'Privacy & control | SpeakMess',
    description: 'Local processing, opt-in microphone capture, and local voice reference storage.'
  },
  about: {
    title: 'About | SpeakMess',
    description: 'SpeakMess desktop voice-cloning meeting autopilot.'
  }
}

const scenarios = [
  {
    id: 'status',
    label: 'Status check',
    speaker: 'Alex',
    heard: '“Are we on track to ship the Linux build before Friday?”',
    draft: '“Yes, tests are passing. I will share the checklist after this call.”'
  },
  {
    id: 'timeline',
    label: 'Timeline ask',
    speaker: 'Morgan',
    heard: '“When can we review the audio routing changes?”',
    draft: '“Tomorrow morning works. I will walk everyone through it then.”'
  },
  {
    id: 'handoff',
    label: 'Quick handoff',
    speaker: 'Priya',
    heard: '“Can you cover the mic setup while I share my screen?”',
    draft: '“Select the SpeakMess virtual mic in call settings and keep going.”'
  }
]

const brandMark = (size = 'h-7') => `
  <span class="inline-flex items-center gap-2.5">
    <svg viewBox="0 0 28 38" fill="none" aria-hidden="true" class="${size} w-auto">
      <rect x="0" y="0" width="28" height="38" rx="14" fill="#f04b2b"/>
      <circle cx="14" cy="14" r="6.8" fill="#0c090a"/>
    </svg>
    <span class="text-lg font-semibold tracking-tight text-ink">SpeakMess</span>
  </span>`

const icons = {
  play: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true" class="h-3.5 w-3.5"><path d="M6.5 4.8v10.4L15 10 6.5 4.8Z" fill="currentColor"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-5 w-5"><path d="M4 10v4m4-7v10m4-13v16m4-12v8m4-5v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-5 w-5"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V16A2.5 2.5 0 0 1 5 13.5v-7Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-5 w-5"><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-3 0h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-5 w-5"><rect x="6" y="6" width="12" height="12" rx="2.5" stroke="currentColor" stroke-width="1.7"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-4 w-4"><path d="M5 12.5 9.5 17 19 7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-4 w-4"><path d="M4 7h10m4 0h2M4 17h4m4 0h8M14 5v4M8 15v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-4 w-4"><rect x="5" y="11" width="14" height="9" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 1 1 8 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="h-4 w-4"><path d="M5 9.5h4l5-4v13l-5-4H5v-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M17.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
}

function resolvePageFromPath(pathname) {
  const clean = pathname.replace(new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), '').replace(/^\/+|\/+$/g, '')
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

function header(page) {
  const links = [['Home', 'home'], ['How it works', 'how'], ['Privacy', 'privacy'], ['About', 'about']]
  return `
    <div class="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <header class="shell flex h-[72px] items-center justify-between">
        <a href="${paths.home}" data-link aria-label="SpeakMess home" class="flex items-center">
          ${brandMark('h-7')}
        </a>
        <nav class="desktop-nav flex items-center gap-8 text-sm" aria-label="Main navigation">
          ${links.map(([label, key]) => `<a class="nav-link" data-link href="${paths[key]}" ${page === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
        </nav>
        <details class="mobile-menu relative">
          <summary class="list-none cursor-pointer rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink">Menu</summary>
          <nav class="absolute right-0 top-12 z-30 grid min-w-44 gap-3 rounded-2xl border border-line-strong bg-surface p-5 text-sm shadow-2xl" aria-label="Mobile navigation">
            ${links.map(([label, key]) => `<a class="nav-link" data-link href="${paths[key]}" ${page === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
          </nav>
        </details>
      </header>
    </div>`
}

function footer() {
  return `
    <footer class="mt-20 border-t border-line">
      <div class="shell flex flex-wrap items-center justify-between gap-6 py-8">
        ${brandMark('h-6')}
        <div class="flex flex-wrap gap-7 text-xs">
          <a class="footer-link" data-link href="${paths.how}">How it works</a>
          <a class="footer-link" data-link href="${paths.privacy}">Privacy</a>
          <a class="footer-link" data-link href="${paths.about}">About</a>
        </div>
        <p class="text-xs text-muted">© ${new Date().getFullYear()} SpeakMess</p>
      </div>
    </footer>`
}

function home() {
  const initial = scenarios[0]
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <section class="shell grid items-center gap-10 py-10 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 lg:py-12">
        <div>
          <h1 data-animate="hero" class="hero-title max-w-[600px]">Keep your voice <span class="text-primary">in the room.</span></h1>
          <p data-animate="hero" class="body-copy mt-5 max-w-[440px]">Live transcript to your cloned voice. You choose when it speaks.</p>
          <div data-animate="hero" class="mt-7 flex flex-wrap items-center gap-3">
            <a class="button-primary" data-link href="${paths.how}">See how it works</a>
            <a class="button-secondary" data-link href="${paths.privacy}">Privacy & control</a>
          </div>
        </div>
        <div data-animate="hero" class="hero-showcase overflow-hidden">
          <div class="overflow-hidden rounded-2xl border border-white/10">
            <img data-parallax="-14" src="${heroVoiceDark}" alt="Matte black studio microphone beside glowing coral audio waveform" class="aspect-[16/11] max-h-[370px] w-full scale-105 object-cover" />
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-3 rounded-2xl bg-surface-alt px-4 py-2.5">
            <div class="flex items-center gap-3">
              <span class="h-2.5 w-2.5 rounded-full bg-tertiary"></span>
              <div>
                <p class="text-xs font-semibold text-ink">Cloned voice ready</p>
                <p class="text-[11px] text-muted">Virtual microphone · On your device</p>
              </div>
            </div>
            <div class="eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
          </div>
        </div>
      </section>

      <section class="shell py-10 lg:py-14">
        <div data-animate="reveal" class="surface-panel p-6 md:p-9">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
            <h2 class="text-xl font-semibold md:text-2xl">Hear the call. Approve the reply.</h2>
            <div class="flex flex-wrap gap-2" role="tablist" aria-label="Conversation scenarios">
              ${scenarios.map((item, idx) => `<button type="button" role="tab" data-scenario="${item.id}" aria-selected="${idx === 0 ? 'true' : 'false'}" class="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-75 ${idx === 0 ? 'bg-primary text-white' : 'bg-surface-alt text-muted hover:text-ink'}">${item.label}</button>`).join('')}
            </div>
          </div>
          <div data-scenario-panel class="mt-7 grid gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <div class="flex items-center gap-2 text-xs font-semibold text-secondary">${icons.chat}<span data-scenario-speaker>${initial.speaker}</span></div>
              <p data-scenario-heard class="mt-2.5 text-lg leading-relaxed text-muted">${initial.heard}</p>
            </div>
            <div class="relative overflow-hidden rounded-2xl border border-primary/25 bg-primary-soft p-5">
              <div data-voice-progress class="pointer-events-none absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-primary/15"></div>
              <div class="relative z-10 flex items-center justify-between gap-3">
                <div class="flex items-center gap-2 text-xs font-semibold text-primary">${icons.wave}<span data-voice-status>Draft ready</span></div>
                <div data-voice-bars class="eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
              </div>
              <p data-scenario-draft class="relative z-10 mt-2.5 text-lg font-medium leading-relaxed text-ink">${initial.draft}</p>
              <div class="relative z-10 mt-4 flex items-center justify-between gap-3 border-t border-primary/15 pt-3">
                <span class="text-[11px] text-muted">Routed to virtual microphone</span>
                <button type="button" data-voice-trigger class="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-75 hover:bg-primary-hover">${icons.play}<span>Approve & speak</span></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="shell py-8 lg:py-10">
        <div data-animate="stage" class="surface-panel p-6 md:p-10 lg:p-12">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <h2 class="display-title text-ink">Inside the desktop app.</h2>
            <p class="text-sm text-muted">Local speech service. One-time voice clip.</p>
          </div>
          <div class="mt-8 grid items-start gap-8 lg:grid-cols-[1.2fr_.8fr]">
            <div data-parallax="-10">
              <img src="${appVoiceSetup}" alt="SpeakMess voice setup screen for uploading a reference voice clip" class="w-full rounded-2xl border border-line-strong shadow-2xl transition-transform duration-75 hover:-translate-y-0.5" />
            </div>
            <div data-parallax="12" class="space-y-6">
              <img src="${appServiceStartup}" alt="SpeakMess desktop startup screen showing local speech service initialization" class="w-full rounded-2xl border border-line-strong shadow-xl transition-transform duration-75 hover:-translate-y-0.5" />
              <div data-animate="stagger-group" class="grid grid-cols-3 gap-3 border-t border-line pt-5 text-xs text-muted">
                <div data-animate-item class="flex items-center gap-2 text-ink"><span class="text-tertiary">${icons.mic}</span><span>Voice capture</span></div>
                <div data-animate-item class="flex items-center gap-2 text-ink"><span class="text-secondary">${icons.chat}</span><span>Live context</span></div>
                <div data-animate-item class="flex items-center gap-2 text-ink"><span class="text-primary">${icons.wave}</span><span>Your voice</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="shell py-14 lg:py-16">
        <div class="relative">
          <div class="pointer-events-none absolute left-0 right-0 top-12 hidden h-px bg-line lg:block">
            <div data-signal-line class="h-full w-full bg-gradient-to-r from-primary via-secondary to-tertiary"></div>
          </div>
          <div data-animate="stagger-group" class="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div data-animate-item class="signal-node">
              <div class="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary">${icons.chat}</div>
              <h2 class="mt-4 text-lg font-semibold">Live context</h2>
              <p class="mt-1.5 text-sm text-muted">Tracks recent speech so replies stay on topic.</p>
            </div>
            <div data-animate-item class="signal-node lg:mt-6">
              <div class="grid h-11 w-11 place-items-center rounded-2xl bg-secondary-soft text-secondary">${icons.wave}</div>
              <h2 class="mt-4 text-lg font-semibold">Next-line drafts</h2>
              <p class="mt-1.5 text-sm text-muted">Edit or replace any suggestion before speaking.</p>
            </div>
            <div data-animate-item class="signal-node">
              <div class="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary">${icons.mic}</div>
              <h2 class="mt-4 text-lg font-semibold">Virtual mic</h2>
              <p class="mt-1.5 text-sm text-muted">Routes cloned speech straight to your meeting app.</p>
            </div>
            <div data-animate-item class="signal-node lg:mt-6">
              <div class="grid h-11 w-11 place-items-center rounded-2xl bg-tertiary-soft text-tertiary">${icons.cpu}</div>
              <h2 class="mt-4 text-lg font-semibold">Private & local</h2>
              <p class="mt-1.5 text-sm text-muted">Voice cloning and speech capture stay on your machine.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="shell grid items-start gap-12 border-t border-line py-16 lg:grid-cols-[.82fr_1.18fr] lg:py-20">
        <div data-animate="reveal" class="lg:sticky lg:top-24">
          <h2 class="display-title">Autopilot doesn't mean unattended.</h2>
          <p class="body-copy mt-4">Microphone capture waits for you. Drafts never speak alone.</p>
          <a class="mt-5 inline-flex items-center text-sm font-semibold text-primary hover:underline" data-link href="${paths.privacy}">Privacy and control</a>
        </div>
        <div class="relative pl-6">
          <div class="control-rail"><div data-progress-rail class="control-rail-fill"></div></div>
          <div data-animate="stagger-group">
            <div data-animate-item class="feature-row"><span class="feature-index">${icons.check}</span><div><h3 class="font-semibold">Review before speaking</h3><p class="mt-1 text-sm text-muted">Approve Autopilot drafts or type your own line.</p></div></div>
            <div data-animate-item class="feature-row"><span class="feature-index">${icons.sliders}</span><div><h3 class="font-semibold">Explicit audio routing</h3><p class="mt-1 text-sm text-muted">Pick your mic input, virtual output, and monitor device.</p></div></div>
            <div data-animate-item class="feature-row"><span class="feature-index">${icons.speaker}</span><div><h3 class="font-semibold">Opt-in listening</h3><p class="mt-1 text-sm text-muted">Capture stays off on launch until you enable it.</p></div></div>
            <div data-animate-item class="feature-row"><span class="feature-index">${icons.lock}</span><div><h3 class="font-semibold">Local voice profile</h3><p class="mt-1 text-sm text-muted">Your reference clip stays in local app data.</p></div></div>
          </div>
        </div>
      </section>

      <section class="shell pb-4">
        <div data-animate="reveal" class="flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-line-strong bg-surface-alt px-7 py-10 md:px-12 md:py-12">
          <div>
            <h2 class="text-2xl font-semibold md:text-3xl">Built for real calls.</h2>
            <p class="mt-1.5 text-sm text-muted">See how local voice cloning connects to your virtual microphone.</p>
          </div>
          <a class="button-primary" data-link href="${paths.how}">See the workflow</a>
        </div>
      </section>
    </main>`
}

function how() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <div class="shell">
        <section class="max-w-2xl pb-12 pt-14 md:pt-16">
          <h1 data-animate="hero" class="display-title">From conversation to your voice.</h1>
          <p data-animate="hero" class="body-copy mt-4">Four steps from voice setup to virtual microphone output.</p>
        </section>
        <div class="relative pl-6 md:pl-8">
          <div class="control-rail"><div data-progress-rail class="control-rail-fill"></div></div>
          <section data-animate="reveal" class="grid gap-10 border-t border-line py-12 md:grid-cols-[.72fr_1.28fr]">
            <div><span class="step-number">01</span><h2 class="mt-4 text-2xl font-semibold">Set up your voice</h2><p class="mt-2 text-sm leading-7 text-muted">Upload one clean clip to create your personal voice profile.</p></div>
            <img data-parallax="-8" src="${appVoiceSetup}" alt="SpeakMess reference voice clip upload screen" class="w-full rounded-2xl border border-line-strong shadow-xl" />
          </section>
          <section data-animate="reveal" class="grid gap-10 border-t border-line py-12 md:grid-cols-[.72fr_1.28fr]">
            <div><span class="step-number">02</span><h2 class="mt-4 text-2xl font-semibold">Capture the call</h2><p class="mt-2 text-sm leading-7 text-muted">Live speech detection keeps recent conversation ready.</p></div>
            <div data-animate="stagger-group" class="space-y-4 border-l-2 border-line-strong pl-6">
              <div data-animate-item class="flex gap-3"><span class="avatar">01</span><p class="text-sm text-muted">The team finished the first round of testing.</p></div>
              <div data-animate-item class="flex gap-3"><span class="avatar">02</span><p class="text-sm text-muted">Waiting on feedback from the review group.</p></div>
              <div data-animate-item class="flex gap-3"><span class="avatar you">03</span><p class="text-sm text-ink">Context stays ready for the next reply.</p></div>
            </div>
          </section>
          <section data-animate="reveal" class="grid gap-10 border-t border-line py-12 md:grid-cols-[.72fr_1.28fr]">
            <div><span class="step-number">03</span><h2 class="mt-4 text-2xl font-semibold">Draft a next line</h2><p class="mt-2 text-sm leading-7 text-muted">Autopilot suggests a natural reply from recent context.</p></div>
            <div class="note-panel flex items-start gap-3 p-6 md:p-8">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">${icons.chat}</span>
              <p class="text-xl font-medium leading-snug text-ink">“I'll share the updated timeline once the review wraps up.”</p>
            </div>
          </section>
          <section data-animate="reveal" class="grid gap-10 border-y border-line py-12 md:grid-cols-[.72fr_1.28fr]">
            <div><span class="step-number">04</span><h2 class="mt-4 text-2xl font-semibold">Route to the meeting</h2><p class="mt-2 text-sm leading-7 text-muted">Your spoken reply plays to your call mic and local headphones.</p></div>
            <div class="flex flex-wrap items-center gap-3 self-center text-sm font-medium">
              <span>Transcript</span><span class="h-1.5 w-1.5 rounded-full bg-line-strong" aria-hidden="true"></span>
              <span class="text-primary">Your voice</span><span class="h-1.5 w-1.5 rounded-full bg-line-strong" aria-hidden="true"></span>
              <span class="text-secondary">Virtual mic</span><span class="h-1.5 w-1.5 rounded-full bg-line-strong" aria-hidden="true"></span>
              <span>Meeting app</span>
            </div>
          </section>
        </div>
        <section data-animate="reveal" class="py-12">
          <a data-link href="${paths.privacy}" class="inline-flex items-center text-sm font-semibold text-primary hover:underline">Privacy and microphone controls</a>
        </section>
      </div>
    </main>`
}

function privacy() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <div class="shell">
        <section class="max-w-2xl pb-12 pt-14 md:pt-16">
          <h1 data-animate="hero" class="display-title">Your voice stays yours.</h1>
          <p data-animate="hero" class="body-copy mt-4">Local desktop pipeline with opt-in microphone controls.</p>
        </section>
        <section data-animate="stagger-group" class="max-w-3xl border-t border-line">
          <article data-animate-item class="py-7"><h2 class="text-lg font-semibold">On-device voice</h2><p class="mt-2 text-sm leading-7 text-muted">Voice cloning, speech recognition, and audio routing run directly on your computer.</p></article>
          <article data-animate-item class="border-t border-line py-7"><h2 class="text-lg font-semibold">Opt-in microphone</h2><p class="mt-2 text-sm leading-7 text-muted">Capture starts off on launch and waits for your explicit toggle.</p></article>
          <article data-animate-item class="border-t border-line py-7"><h2 class="text-lg font-semibold">Private voice clip</h2><p class="mt-2 text-sm leading-7 text-muted">Saved locally on your machine and replaced only when you choose.</p></article>
          <article data-animate-item class="border-t border-line py-7"><h2 class="text-lg font-semibold">Your own model key</h2><p class="mt-2 text-sm leading-7 text-muted">Stored locally on your device. Only conversation context is sent when generating a reply.</p></article>
          <article data-animate-item class="border-y border-line py-7"><h2 class="text-lg font-semibold">Direct call routing</h2><p class="mt-2 text-sm leading-7 text-muted">Audio routes to a virtual mic you select inside your meeting app.</p></article>
        </section>
        <section data-animate="reveal" class="mt-10 max-w-3xl">
          <a data-link href="${paths.how}" class="inline-flex items-center text-sm font-semibold text-primary hover:underline">See how it works</a>
        </section>
      </div>
    </main>`
}

function about() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <div class="shell">
        <section class="max-w-2xl pb-12 pt-14 md:pt-16">
          <h1 data-animate="hero" class="display-title">Stay present without always speaking.</h1>
          <p data-animate="hero" class="body-copy mt-4">A local voice pipeline paired with language-model drafts.</p>
        </section>
        <section data-animate="reveal" class="grid gap-10 border-y border-line py-12 md:grid-cols-[.8fr_1.2fr]">
          <div><h2 class="text-sm font-semibold text-primary">The idea</h2></div>
          <div><p class="text-xl leading-relaxed">Not an AI avatar or recorder. A desktop tool that drafts a reply and speaks it only when you approve.</p></div>
        </section>
        <section data-animate="reveal" class="grid gap-10 py-12 md:grid-cols-[.8fr_1.2fr]">
          <div><h2 class="text-sm font-semibold text-secondary">Built around</h2></div>
          <div data-animate="stagger-group" class="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <div data-animate-item><h3 class="font-semibold">Your own voice</h3><p class="mt-1 text-sm text-muted">One clean sample creates a private voice profile.</p></div>
            <div data-animate-item><h3 class="font-semibold">Live call awareness</h3><p class="mt-1 text-sm text-muted">Follows what was just said without recording the call.</p></div>
            <div data-animate-item><h3 class="font-semibold">On-device pipeline</h3><p class="mt-1 text-sm text-muted">Runs locally on your desktop rather than a hosted service.</p></div>
            <div data-animate-item><h3 class="font-semibold">Explicit approval</h3><p class="mt-1 text-sm text-muted">Nothing speaks into the call until you confirm.</p></div>
            <div data-animate-item><h3 class="font-semibold">Meeting-app ready</h3><p class="mt-1 text-sm text-muted">Works as a standard microphone input in any call.</p></div>
            <div data-animate-item><h3 class="font-semibold">Local headphones</h3><p class="mt-1 text-sm text-muted">Hear your spoken replies privately before or during output.</p></div>
          </div>
        </section>
        <section data-animate="reveal" class="border-t border-line py-12">
          <div class="grid gap-8 md:grid-cols-[.8fr_1.2fr]">
            <div><h2 class="text-sm font-semibold text-tertiary">Status</h2></div>
            <div>
              <h3 class="text-xl font-semibold">Early access in development.</h3>
              <p class="mt-2 text-sm text-muted">Desktop experience is actively being refined ahead of broader release.</p>
              <a data-link href="${paths.how}" class="mt-4 inline-flex items-center text-sm font-semibold text-primary hover:underline">See how it works</a>
            </div>
          </div>
        </section>
      </div>
    </main>`
}

function bindHomeInteractions() {
  const buttons = document.querySelectorAll('[data-scenario]')
  const panel = document.querySelector('[data-scenario-panel]')
  const speakerEl = document.querySelector('[data-scenario-speaker]')
  const heardEl = document.querySelector('[data-scenario-heard]')
  const draftEl = document.querySelector('[data-scenario-draft]')
  const triggerBtn = document.querySelector('[data-voice-trigger]')
  const statusEl = document.querySelector('[data-voice-status]')
  const progressEl = document.querySelector('[data-voice-progress]')
  const barsEl = document.querySelector('[data-voice-bars]')

  if (buttons.length && panel && speakerEl && heardEl && draftEl) {
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = scenarios.find((s) => s.id === btn.dataset.scenario)
        if (!target) return
        buttons.forEach((b) => {
          const active = b === btn
          b.setAttribute('aria-selected', active ? 'true' : 'false')
          b.className = `rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-75 ${active ? 'bg-primary text-white' : 'bg-surface-alt text-muted hover:text-ink'}`
        })
        speakerEl.textContent = target.speaker
        heardEl.textContent = target.heard
        draftEl.textContent = target.draft
        if (statusEl) statusEl.textContent = 'Draft ready'
        if (progressEl) {
          progressEl.style.transform = 'scaleX(0)'
          progressEl.style.opacity = '0'
        }
        barsEl?.classList.remove('is-speaking')
        if (triggerBtn) triggerBtn.disabled = false
        animateScenarioSwap(panel)
      })
    })
  }

  if (triggerBtn && statusEl && progressEl) {
    triggerBtn.addEventListener('click', () => {
      animateVoicePreview({ button: triggerBtn, statusEl, progressEl, barsEl })
    })
  }
}

const content = { home, how, privacy, about }
const app = document.querySelector('#app')

function renderPage(page, { hash = '', skipScroll = false } = {}) {
  killRouteAnimations()
  document.body.dataset.page = page
  updateDocumentMeta(page)
  app.innerHTML = `${header(page)}${(content[page] || home)()}${footer()}`

  if (page === 'home') bindHomeInteractions()

  if (!skipScroll) {
    if (hash) {
      const targetId = hash.slice(1)
      setTimeout(() => {
        const el = document.getElementById(targetId)
        if (el) scrollTo(el, { immediate: true })
        ScrollTrigger.refresh()
      }, 60)
    } else {
      const lenis = getLenis()
      if (lenis) {
        lenis.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
    }
  }

  animateRouteIn()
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
  navigate(anchor.href)
})

window.addEventListener('popstate', () => {
  const page = resolvePageFromPath(window.location.pathname)
  renderPage(page, { hash: window.location.hash })
})

initSmoothScroll()
window.addEventListener('load', () => ScrollTrigger.refresh())
renderPage(resolvePageFromPath(window.location.pathname), { hash: window.location.hash, skipScroll: true })
