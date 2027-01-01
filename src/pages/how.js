import appVoiceSetup from '../assets/app-voice-setup.png'
import appMeetingDetect from '../assets/app-meeting-detect.png'
import { paths } from '../components/layout.js'
import { initPatchBay } from '../lib/animations.js'

const modules = [
  {
    num: '01',
    led: 'led-green',
    tag: 'Reference voice',
    title: 'Load your vocal profile',
    body: 'One clean reference clip defines the voice timbre stored on your machine.',
    signalLabel: 'Signal state',
    signalValue: 'Voice timbre locked · Ready for synthesis',
    media: `<div class="shot-frame"><img src="${appVoiceSetup}" width="944" height="401" loading="lazy" alt="SpeakMess reference voice clip upload screen" /></div>`,
  },
  {
    num: '02',
    led: 'led-amber',
    tag: 'Call capture',
    title: 'Transcribe what you hear',
    body: 'Meeting detection waits for explicit start, then turns incoming speech into local text.',
    signalLabel: 'Captured from call',
    signalValue: '“Is the Linux build ready for Friday?”',
    media: `<div class="shot-frame"><img src="${appMeetingDetect}" width="910" height="383" loading="lazy" alt="SpeakMess meeting detection prompt with explicit capture start control" /></div>`,
  },
  {
    num: '03',
    led: 'led-amber',
    tag: 'Reply draft',
    title: 'Draft a response from context',
    body: 'Recent transcript text is sent to the model provider you configure to propose a reply.',
    media: `
      <div class="stage module-quote">
        <p class="module-signal-label">Proposed line waiting for approval</p>
        <p class="module-quote-text">“Yes, tests are passing. I will share the notes after this call.”</p>
      </div>`,
  },
  {
    num: '04',
    led: 'led-coral',
    tag: 'Virtual mic out',
    title: 'Speak into the meeting',
    body: 'Your approved line is synthesized locally in your voice and routed to the virtual mic.',
    media: `
      <div class="stage module-quote">
        <p class="module-signal-label">Output signal live</p>
        <p class="module-quote-text">“Yes, tests are passing. I will share the notes after this call.”</p>
        <p class="mt-4 text-xs text-muted">Routed to virtual microphone and local headphones</p>
      </div>`,
  },
]

export function how() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <div class="shell">
        <section class="page-hero">
          <h1 class="page-title">One sentence.<br />Four steps</h1>
          <p class="page-lede">Scroll to trace a line from incoming call speech to your virtual microphone. Capture stays off until you start it.</p>
        </section>

        <section data-patch-bay class="patch-bay page-section">
          <div class="patch-cable-track" aria-hidden="true">
            <div data-patch-cable class="patch-cable-signal"></div>
          </div>

          ${modules.map((mod) => `
            <article data-patch-module class="patch-module">
              <span class="patch-jack" aria-hidden="true"></span>
              <div class="grid gap-8 md:grid-cols-[.92fr_1.08fr] md:items-center">
                <div>
                  <h2 class="module-title">${mod.title}</h2>
                  <p class="module-body">${mod.body}</p>
                  ${mod.signalValue ? `
                    <div class="module-signal">
                      <p class="module-signal-label">${mod.signalLabel}</p>
                      <p class="module-signal-value">${mod.signalValue}</p>
                    </div>` : ''}
                </div>
                ${mod.media}
              </div>
            </article>
          `).join('')}
        </section>

        <section class="page-section">
          <div class="next-panel">
            <div>
              <h2>See exactly what crosses the boundary</h2>
              <p>Two data zones: everything voice-related stays local; only transcript text goes to your model provider when you ask for a draft.</p>
            </div>
            <a class="pill pill-ink" data-link href="${paths.privacy}">Inspect data zones</a>
          </div>
        </section>
      </div>
    </main>`
}

export function bindHowInteractions() {
  const bay = document.querySelector('[data-patch-bay]')
  const cable = document.querySelector('[data-patch-cable]')
  const patchModules = Array.from(document.querySelectorAll('[data-patch-module]'))
  if (bay && cable && patchModules.length) {
    initPatchBay({ bay, cable, modules: patchModules })
  }
}
