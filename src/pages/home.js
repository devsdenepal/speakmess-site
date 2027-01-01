import appSpeakView from '../assets/app-speak-view.png'
import appMeetingDetect from '../assets/app-meeting-detect.png'
import appWorkspaces from '../assets/app-workspaces.png'
import appVoiceSetup from '../assets/app-voice-setup.png'
import { paths, icons } from '../components/layout.js'
import { animateScenarioSwap, animateVoicePreview, stopVoicePreview, initRail } from '../lib/animations.js'
import { createVoiceCanvas } from '../lib/voiceCanvas.js'
import { prefersReducedMotion } from '../lib/smoothScroll.js'
import { ScrollTrigger } from '../lib/gsap.js'

const scenarios = [
  {
    id: 'status',
    label: 'Status check',
    speaker: 'Alex',
    heard: '“Is the Linux build ready for Friday?”',
    draft: 'Yes, tests are passing. I will share the notes after this call.',
  },
  {
    id: 'timeline',
    label: 'Timeline ask',
    speaker: 'Morgan',
    heard: '“When can we review the audio routing changes?”',
    draft: 'Tomorrow morning works. I will walk everyone through it then.',
  },
  {
    id: 'handoff',
    label: 'Quick handoff',
    speaker: 'Priya',
    heard: '“Can you cover the mic setup while I share my screen?”',
    draft: 'Select the SpeakMess virtual mic in call settings and keep going.',
  },
]

const appScreens = [
  {
    id: 'speak',
    num: '01',
    label: 'Speak',
    src: appSpeakView,
    width: 1333,
    height: 612,
    alt: 'SpeakMess Speak workspace with sidebar, microphone toggle, and Autopilot status',
    caption: 'Live microphone control and Autopilot status in one view',
    window: 'Speak · Desk console',
  },
  {
    id: 'meeting',
    num: '02',
    label: 'Meeting prompt',
    src: appMeetingDetect,
    width: 910,
    height: 383,
    alt: 'SpeakMess meeting detection prompt with workspace, session title, and speaking budget',
    caption: 'Detects active calls and waits for explicit capture approval',
    window: 'Meeting detected · Firefox',
  },
  {
    id: 'workspaces',
    num: '03',
    label: 'Workspaces',
    src: appWorkspaces,
    width: 910,
    height: 383,
    alt: 'SpeakMess Workspaces view for organizing session notes and slides',
    caption: 'Keep session context, talk notes, and meeting memory organized',
    window: 'Workspaces · Session workspace',
  },
  {
    id: 'setup',
    num: '04',
    label: 'Voice setup',
    src: appVoiceSetup,
    width: 944,
    height: 401,
    alt: 'SpeakMess voice setup screen for uploading a reference voice clip',
    caption: 'One-time reference voice clip saved locally on your computer',
    window: 'Voice setup · Reference clip',
  },
]

const appMocks = {
  speak: `
    <div class="app-mobile grid gap-3 p-4 text-left">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm font-medium text-ink">Speak</span>
        <span class="flex items-center gap-2 text-xs text-muted"><span class="led led-green"></span>Autopilot started</span>
      </div>
      <div class="rounded-xl border border-line bg-surface p-3">
        <p class="text-xs font-medium text-ink">Microphone</p>
        <p class="mt-1 flex items-center gap-2 text-xs text-muted"><span class="led led-green"></span>Live: KDM-A1 EverGreen</p>
      </div>
      <div class="rounded-xl border border-line bg-surface p-3">
        <p class="text-xs font-medium text-ink">Autopilot</p>
        <p class="mt-1 text-xs leading-5 text-muted">Listening to your live transcript; new lines are spoken automatically</p>
      </div>
    </div>`,
  meeting: `
    <div class="app-mobile grid gap-3 p-4 text-left">
      <div>
        <p class="text-sm font-medium text-ink">Meeting detected · Firefox</p>
        <p class="mt-1 text-xs leading-5 text-muted">Nothing is recorded until you start a session</p>
      </div>
      <div class="grid gap-2">
        <div class="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2">
          <span class="text-xs text-muted">Workspace</span>
          <span class="text-xs text-ink">Session workspace</span>
        </div>
        <div class="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2">
          <span class="text-xs text-muted">Session title</span>
          <span class="text-xs text-ink">Firefox meeting</span>
        </div>
        <div class="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2">
          <span class="text-xs text-muted">Speaking time budget</span>
          <span class="text-xs text-ink">5 minutes</span>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="inline-flex h-8 items-center rounded-lg border border-line-strong bg-surface-raised px-3 text-xs font-medium text-ink">Start session &amp; capture</span>
        <span class="text-xs text-muted">Not now</span>
      </div>
    </div>`,
  workspaces: `
    <div class="app-mobile grid gap-3 p-4 text-left">
      <div>
        <p class="text-sm font-medium text-ink">Workspaces</p>
        <p class="mt-1 text-xs leading-5 text-muted">Prepare talks from your slides and keep meeting memory in one place</p>
      </div>
      <div class="rounded-xl border border-line bg-surface p-3">
        <p class="text-xs font-medium text-ink">Session workspace</p>
        <p class="mt-1 text-xs text-muted">Workspace for tech sessions</p>
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
          <span>1 session</span>
          <span>Next: Intro to open source · 2 min</span>
        </div>
      </div>
    </div>`,
  setup: `
    <div class="app-mobile grid gap-3 p-4 text-left">
      <div>
        <p class="text-sm font-medium text-ink">Set up your voice</p>
        <p class="mt-1 text-xs leading-5 text-muted">Upload one clean clip; SpeakMess saves it on this computer</p>
      </div>
      <div class="rounded-xl border border-line bg-surface p-3">
        <p class="text-xs font-medium text-ink">Reference voice clip</p>
        <p class="mt-1 text-xs text-muted">MP3, WAV, FLAC, M4A or OGG, up to 25 MB</p>
        <span class="mt-3 inline-flex h-8 items-center rounded-lg border border-line-strong bg-surface-raised px-3 text-xs font-medium text-ink">Choose file</span>
      </div>
    </div>`,
}

const railSteps = [
  {
    num: '01',
    tag: 'Voice locked',
    led: 'led-green',
    variant: 'is-cream',
    title: 'Your reference clip stays local',
    body: 'One clean recording defines the timbre. It lives in your app data and is only replaced from Settings.',
    viz: `
      <div class="rail-viz-row">
        <span class="text-xs font-medium text-ink">Local voice profile</span>
        <span class="rail-chip">On-device profile</span>
      </div>
      <div class="rail-bars" aria-hidden="true">
        <span style="height: 34%"></span><span style="height: 62%"></span><span style="height: 88%"></span><span style="height: 52%"></span><span style="height: 74%"></span><span style="height: 40%"></span><span style="height: 66%"></span><span style="height: 28%"></span>
      </div>`,
  },
  {
    num: '02',
    tag: 'Call captured',
    led: 'led-amber',
    variant: 'stage',
    title: 'Capture starts only when you say so',
    body: 'SpeakMess spots the call and waits for explicit approval. Speech recognition runs locally on your machine.',
    viz: `
      <div class="rail-quote">“Is the Linux build ready for Friday?”</div>
      <div class="rail-viz-row mt-4">
        <span class="led led-green" aria-hidden="true"></span>
        <span class="text-xs text-muted">Transcript · on device</span>
      </div>`,
  },
  {
    num: '03',
    tag: 'Reply drafted',
    led: 'led-dark',
    variant: 'is-coral',
    title: 'The next line is ready before you are',
    body: 'Recent transcript text goes to the model provider you configure to propose a reply. Nothing is spoken yet.',
    viz: `
      <div class="rail-quote">“Yes, tests are passing. I will share the notes after this call.”</div>
      <div class="rail-viz-row mt-4">
        <span class="led led-dark" aria-hidden="true"></span>
        <span class="text-xs font-medium">Waiting for approval</span>
      </div>`,
  },
  {
    num: '04',
    tag: 'Takeover',
    led: 'led-coral',
    variant: 'stage',
    title: 'Press the key. Speak in your voice',
    body: 'The approved line is synthesized on-device and routed to your virtual mic and headphones. Press again to return to silent standby.',
    viz: `
      <div class="rail-key-demo" aria-hidden="true">
        <span class="led led-coral"></span>
        <span>Takeover</span>
      </div>
      <div class="rail-viz-row mt-4">
        <span class="text-xs text-muted">Virtual mic live</span>
        <span class="text-xs text-muted">Local synthesis</span>
      </div>`,
  },
]

function renderWordsMarkup(text) {
  return text
    .trim()
    .split(/\s+/)
    .map((word) => `<span data-word class="spoken-word is-spoken">${word}</span>`)
    .join(' ')
}

function heroSection() {
  return `
    <div data-hero-scroll class="hero-scroll">
      <div class="hero-sticky">
        <div class="shell hero-shell">
          <section class="hero-stage stage" data-hero-stage>
            <canvas data-hero-canvas class="hero-wave" aria-hidden="true"></canvas>

            <div class="hero-center">
              <h1 class="hero-display">Your voice stays<br />in the room</h1>
              <p data-hero-qualifier class="hero-qualifier">even when you step away.</p>
              <p class="hero-body">SpeakMess drafts the next line from your live call and speaks it in your cloned voice, only when you press the key.</p>
              <div class="hero-actions">
                <a class="pill pill-ink" data-link href="${paths.home}#desk">Try the desk</a>
                <a class="pill pill-outline" data-link href="${paths.how}">See the signal path</a>
              </div>
            </div>

            <div class="hero-bottom">
              <ul class="hero-facts">
                <li><span class="led led-green" aria-hidden="true"></span>Voice stays on-device</li>
                <li><span class="led led-amber" aria-hidden="true"></span>Capture starts muted; speaks only on your word</li>
              </ul>
              <a class="scroll-cue" data-link href="${paths.home}#idea" aria-label="Scroll to explore">
                <span>Scroll to explore</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>`
}

function ideaSection() {
  return `
    <section id="idea" class="statement">
      <div class="shell">
        <h2 class="statement-heading">Most tools take notes.<br /><span class="text-accent">SpeakMess answers</span></h2>
        <div class="statement-foot">
          <div class="max-w-2xl">
            <p class="body-copy">SpeakMess drafts the next line from your live call, then speaks it in your cloned voice. The thinking runs on the model you choose; the voice stays on your machine.</p>
            <a class="text-link mt-6" data-link href="${paths.how}">Trace one sentence through the desk</a>
          </div>
        </div>
      </div>
    </section>`
}

function railSection() {
  return `
    <section class="rail-section" data-rail aria-labelledby="rail-title">
      <div class="shell rail-head">
        <div>
          <h2 id="rail-title" class="section-title">From incoming voice<br />to your virtual mic</h2>
        </div>
        <div class="rail-head-aside">
          <p class="body-copy">Four steps, one decision point. The drafted reply waits until you approve it.</p>
          <a class="text-link" data-link href="${paths.how}">Open the full patch bay</a>
        </div>
      </div>

      <div class="rail-pin" data-rail-pin>
        <div class="rail-viewport" data-rail-viewport>
          <div class="rail-track" data-rail-track>
            ${railSteps.map((step) => `
              <article class="rail-card ${step.variant}" data-rail-card>
                <div class="rail-card-copy">
                  <h3 class="rail-title">${step.title}</h3>
                  <p class="rail-body">${step.body}</p>
                </div>
                <div class="rail-viz">${step.viz}</div>
              </article>
            `).join('')}
          </div>
        </div>

        <div class="shell rail-hud">
          <div class="rail-progress" aria-hidden="true"><span class="rail-progress-fill" data-rail-bar></span></div>
          <div class="rail-controls">
            <span class="rail-counter tabular-nums" data-rail-counter>01 / 04</span>
            <button type="button" class="rail-btn" data-rail-prev aria-label="Previous step">Prev</button>
            <button type="button" class="rail-btn" data-rail-next aria-label="Next step">Next</button>
          </div>
        </div>
      </div>
    </section>`
}

function showcaseSection() {
  return `
    <section id="app-showcase" class="section-block">
      <div class="shell">
        <div class="stage showcase-stage">
          <div class="showcase-head">
            <div>
              <h2 class="section-title">Look inside<br />the console</h2>
              <p class="body-copy mt-4 max-w-md">The real desktop app: live mic control, meeting prompts, workspaces, and a one-time voice setup.</p>
            </div>
            <div class="seg" role="tablist" aria-label="Desktop app views">
              ${appScreens.map((screen, idx) => `
                <button type="button" role="tab" id="app-tab-${screen.id}" aria-controls="app-screen-${screen.id}" aria-selected="${idx === 0 ? 'true' : 'false'}" tabindex="${idx === 0 ? '0' : '-1'}" data-app-tab="${idx}" class="seg-btn">${screen.label}</button>
              `).join('')}
            </div>
          </div>

          <div class="showcase-body">
            ${appScreens.map((screen, idx) => `
              <figure id="app-screen-${screen.id}" role="tabpanel" aria-labelledby="app-tab-${screen.id}" data-app-screen="${idx}" ${idx === 0 ? '' : 'hidden'} class="showcase-screen">
                <div class="showcase-frame">
                  <div class="showcase-chrome" aria-hidden="true">
                    <span class="chrome-dots"><i></i><i></i><i></i></span>
                  </div>
                  <div class="app-screen-media">
                    <img src="${screen.src}" width="${screen.width}" height="${screen.height}" alt="${screen.alt}" />
                    ${appMocks[screen.id] || ''}
                  </div>
                </div>
                <figcaption class="showcase-caption">
                  <span class="flex items-center gap-2"><span class="led led-green" aria-hidden="true"></span><span class="text-sm font-medium text-ink">${screen.label}</span></span>
                  <span class="text-sm text-muted">${screen.caption}</span>
                </figcaption>
              </figure>
            `).join('')}
          </div>

          <div class="showcase-foot">
            <span class="text-xs text-muted tabular-nums" data-app-counter>01 / 04</span>
          </div>
        </div>
      </div>
    </section>`
}

function deskSection() {
  const initial = scenarios[0]
  return `
    <section id="desk" class="desk-section">
      <div class="shell">
        <div class="desk-head">
          <div>
            <h2 class="section-title">Hear the desk answer</h2>
          </div>
          <p class="body-copy max-w-md">Pick a call moment, edit the line, then press Approve &amp; speak. The trace stays still until you do.</p>
        </div>

        <div class="stage desk-console">
          <div class="desk-console-head">
            <div class="seg" role="tablist" aria-label="Conversation scenarios">
              ${scenarios.map((item, idx) => `<button type="button" role="tab" id="scenario-tab-${item.id}" aria-controls="scenario-panel" data-scenario="${item.id}" aria-selected="${idx === 0 ? 'true' : 'false'}" tabindex="${idx === 0 ? '0' : '-1'}" class="seg-btn">${item.label}</button>`).join('')}
            </div>
          </div>

          <div id="scenario-panel" role="tabpanel" data-scenario-panel class="desk-panel">
            <div class="console-well">
              <div>
                <div class="flex items-center gap-2 text-xs font-medium text-muted">
                  <span class="led led-amber" aria-hidden="true"></span>
                  <span data-scenario-speaker>${initial.speaker}</span>
                </div>
                <p data-scenario-heard class="console-heard">${initial.heard}</p>
              </div>
              <div class="console-input-wrap">
                <label for="custom-reply-input" class="block text-xs text-muted">Type your own line</label>
                <input id="custom-reply-input" data-custom-reply type="text" value="${initial.draft}" autocomplete="off" class="console-input" />
              </div>
            </div>

            <div class="console-well console-output">
              <div data-voice-progress class="pointer-events-none absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-primary-soft"></div>
              <div class="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-2 text-xs font-medium text-ink">
                  <span data-demo-led class="led led-amber" aria-hidden="true"></span>
                  <span data-voice-status>Draft ready</span>
                </div>
                <button type="button" data-voice-trigger class="pill pill-coral pill-sm">${icons.play}<span>Approve &amp; speak</span></button>
              </div>
              <p data-scenario-draft class="console-draft">“${renderWordsMarkup(initial.draft)}”</p>
              <div class="relative z-10 border-t border-line pt-4">
                <canvas data-demo-canvas class="h-12 w-full" aria-hidden="true"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`
}

function zonesSection() {
  const localItems = [
    'Voice reference clip',
    'Microphone &amp; speaker audio',
    'Cloned voice output',
    'Credentials &amp; app settings',
  ]
  return `
    <section class="zones-section">
      <div class="shell">
        <div class="zones-head">
          <div>
            <h2 class="section-title">Two zones.<br />One line crosses</h2>
          </div>
          <div class="zones-aside">
            <p class="body-copy">Voice audio stays on your computer. Only recent transcript text goes out when you ask your configured model provider to draft a reply.</p>
            <a class="text-link" data-link href="${paths.privacy}">Inspect the full data map</a>
          </div>
        </div>

        <div class="zones-grid">
          <article class="zone-card stage">
            <div>
              <h3 class="zone-title">Stays on<br />your machine</h3>
              <ul class="zone-list">
                ${localItems.map((item) => `<li><span class="led led-green" aria-hidden="true"></span>${item}</li>`).join('')}
              </ul>
            </div>
            <p class="zone-note">Stored in your user application data directory across launches.</p>
          </article>

          <article class="zone-card zone-card-light">
            <div>
              <h3 class="zone-title">Leaves only<br />on request</h3>
              <div class="zone-callout">
                <span class="zone-callout-label">Recent transcript text</span>
                <span class="zone-callout-join" aria-hidden="true">to</span>
                <span class="zone-callout-target">Your model provider</span>
              </div>
              <p class="zone-copy">Sent only when you trigger Autopilot or request a draft, so your configured model can propose a reply.</p>
            </div>
            <p class="zone-note">SpeakMess runs no hosted cloud. Audio and synthesized voice never leave the machine.</p>
          </article>
        </div>
      </div>
    </section>`
}

function openSection() {
  return `
    <section class="open-section">
      <div class="shell open-grid">
        <div>
          <h2 class="section-title">Early builds,<br />still in progress</h2>
        </div>
        <div>
          <p class="body-copy">The Linux foundation works today: local voice profile, opt-in call capture, model-assisted drafts, and virtual mic routing. Device recovery is still in progress, and macOS and Windows builds plus signed packages are not ready yet.</p>
          <a class="pill pill-outline" data-link href="${paths.about}">Read the project status</a>
        </div>
      </div>
    </section>`
}

function ctaSection() {
  return `
    <section class="cta-section">
      <div class="shell">
        <div class="cta-panel">
          <svg class="cta-art" viewBox="0 0 720 320" fill="none" aria-hidden="true">
            <path d="M20 190c34 0 34-84 68-84s34 128 68 128 34-170 68-170 34 204 68 204 34-236 68-236 34 252 68 252 34-204 68-204 34 116 68 116 34-66 68-66 34 36 68 36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="596" cy="72" r="46" stroke="currentColor" stroke-width="2"/>
            <path d="M578 72h36M596 54v36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <div class="cta-content">
            <h2 class="cta-title">Let your voice<br />stay in the room</h2>
            <p class="cta-copy">Trace one sentence through the patch bay, or read exactly what stays local.</p>
            <div class="flex flex-wrap items-center gap-3">
              <a class="pill pill-dark" data-link href="${paths.how}">Open patch bay</a>
              <a class="pill pill-outline-dark" data-link href="${paths.privacy}">Inspect data zones</a>
            </div>
          </div>
        </div>
      </div>
    </section>`
}

export function home() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      ${heroSection()}
      ${ideaSection()}
      ${railSection()}
      ${showcaseSection()}
      ${deskSection()}
      ${zonesSection()}
      ${openSection()}
      ${ctaSection()}
    </main>`
}

export function bindHomeInteractions() {
  bindHero()
  bindShowcase()
  bindDesk()

  const rail = document.querySelector('[data-rail]')
  if (rail) {
    initRail({
      section: rail,
      pin: rail.querySelector('[data-rail-pin]'),
      viewport: rail.querySelector('[data-rail-viewport]'),
      track: rail.querySelector('[data-rail-track]'),
      cards: Array.from(rail.querySelectorAll('[data-rail-card]')),
      prevBtn: rail.querySelector('[data-rail-prev]'),
      nextBtn: rail.querySelector('[data-rail-next]'),
      counter: rail.querySelector('[data-rail-counter]'),
      bar: rail.querySelector('[data-rail-bar]'),
    })
  }
}

function bindHero() {
  const scrollWrap = document.querySelector('[data-hero-scroll]')
  const canvas = document.querySelector('[data-hero-canvas]')
  const qualifier = document.querySelector('[data-hero-qualifier]')
  if (!scrollWrap) return

  const heroCanvas = createVoiceCanvas(canvas, { baseEnergy: 0.26, mode: 'standby' })
  const phrases = ['even when you step away.', 'even when the call moves fast.', 'even when you need a second.']
  let currentPhrase = -1

  const setPhrase = (index, animate) => {
    if (index === currentPhrase || !qualifier) return
    currentPhrase = index
    qualifier.textContent = phrases[index]
    if (!animate) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof qualifier.animate !== 'function') return
    qualifier.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }

  setPhrase(0, false)
  heroCanvas?.scrub(0)
  if (prefersReducedMotion()) return

  const update = (progress) => {
    heroCanvas?.scrub(progress)
    const index = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2
    setPhrase(index, currentPhrase !== -1)
  }

  ScrollTrigger.create({
    trigger: scrollWrap,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => update(self.progress),
    onRefresh: (self) => update(self.progress),
  })
}

function bindShowcase() {
  const screens = Array.from(document.querySelectorAll('[data-app-screen]'))
  const tabs = Array.from(document.querySelectorAll('[data-app-tab]'))
  const counter = document.querySelector('[data-app-counter]')
  if (!screens.length || !tabs.length) return

  let currentIndex = 0

  const setActive = (nextIndex, focusTab = false) => {
    currentIndex = (nextIndex + screens.length) % screens.length
    screens.forEach((screen, idx) => screen.toggleAttribute('hidden', idx !== currentIndex))
    tabs.forEach((tab, idx) => {
      const active = idx === currentIndex
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
      tab.setAttribute('tabindex', active ? '0' : '-1')
    })
    if (counter) counter.textContent = `${appScreens[currentIndex].num} / ${String(appScreens.length).padStart(2, '0')}`
    if (focusTab) tabs[currentIndex]?.focus()
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => setActive(idx))
    tab.addEventListener('keydown', (event) => {
      let next = null
      if (event.key === 'ArrowRight') next = idx + 1
      else if (event.key === 'ArrowLeft') next = idx - 1
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = tabs.length - 1
      if (next === null) return
      event.preventDefault()
      setActive(next, true)
    })
  })

  setActive(0)
}

function bindDesk() {
  const demoCanvas = createVoiceCanvas(document.querySelector('[data-demo-canvas]'), {
    baseEnergy: 0.18,
    mode: 'standby',
  })
  const buttons = Array.from(document.querySelectorAll('[data-scenario]'))
  const panel = document.querySelector('[data-scenario-panel]')
  const speakerEl = document.querySelector('[data-scenario-speaker]')
  const heardEl = document.querySelector('[data-scenario-heard]')
  const draftEl = document.querySelector('[data-scenario-draft]')
  const customInput = document.querySelector('[data-custom-reply]')
  const triggerBtn = document.querySelector('[data-voice-trigger]')
  const statusEl = document.querySelector('[data-voice-status]')
  const demoLed = document.querySelector('[data-demo-led]')
  const progressEl = document.querySelector('[data-voice-progress]')

  const syncDraftWords = (text) => {
    if (!draftEl) return
    stopVoicePreview()
    const cleaned = text.trim() || scenarios[0].draft
    draftEl.innerHTML = `“${renderWordsMarkup(cleaned)}”`
    if (statusEl) statusEl.textContent = 'Draft ready'
    if (demoLed) demoLed.className = 'led led-amber'
    if (progressEl) {
      progressEl.style.transform = 'scaleX(0)'
      progressEl.style.opacity = '0'
    }
    demoCanvas?.reset()
    if (triggerBtn) triggerBtn.disabled = false
  }

  customInput?.addEventListener('input', () => {
    syncDraftWords(customInput.value)
  })

  if (buttons.length && panel && speakerEl && heardEl && draftEl) {
    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const target = scenarios.find((item) => item.id === btn.dataset.scenario)
        if (!target) return
        buttons.forEach((other) => {
          const selected = other === btn
          other.setAttribute('aria-selected', selected ? 'true' : 'false')
          other.setAttribute('tabindex', selected ? '0' : '-1')
        })
        speakerEl.textContent = target.speaker
        heardEl.textContent = target.heard
        if (customInput) customInput.value = target.draft
        syncDraftWords(target.draft)
        animateScenarioSwap(panel)
      })
      btn.addEventListener('keydown', (event) => {
        let next = null
        if (event.key === 'ArrowRight') next = idx + 1
        else if (event.key === 'ArrowLeft') next = idx - 1
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = buttons.length - 1
        if (next === null) return
        event.preventDefault()
        const targetBtn = buttons[(next + buttons.length) % buttons.length]
        targetBtn.focus()
        targetBtn.click()
      })
    })
  }

  if (triggerBtn && statusEl && progressEl) {
    triggerBtn.addEventListener('click', () => {
      animateVoicePreview({
        button: triggerBtn,
        statusEl,
        progressEl,
        wordsContainer: draftEl,
        canvasCtrl: demoCanvas,
        onState: (state) => {
          if (!demoLed) return
          if (state === 'speaking') demoLed.className = 'led led-coral'
          else if (state === 'done') demoLed.className = 'led led-green'
        },
      })
    })
  }
}
