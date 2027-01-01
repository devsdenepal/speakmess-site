import { paths } from '../components/layout.js'

const stackSpecs = [
  ['Voice synthesis', 'Runs locally on your machine'],
  ['Speech recognition', 'Runs locally on your machine'],
  ['Next-line prediction', 'Uses the model provider you configure'],
  ['Audio routing', 'Virtual microphone and local playback'],
  ['Desktop app', 'Linux-first desktop build'],
]

const experimentalItems = [
  ['Linux foundation', 'The desktop app and virtual mic routing work on Linux today.'],
  ['Cross-platform builds', 'macOS and Windows installers are not yet finalized.'],
  ['Device recovery', 'Automatic recovery when Bluetooth or call devices switch is still in progress.'],
  ['Packaging & signing', 'Signed release packages are still in progress.'],
]

export function about() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <div class="shell">
        <section class="page-hero">
          <h1 class="page-title">Project status,<br />in plain sight</h1>
          <p class="page-lede">Current version and status, with the experimental parts marked. SpeakMess is a pre-launch, desktop-first project.</p>
        </section>

        <section class="spec-plates page-section">
          <div class="spec-plate">
            <div class="spec-head">
              <div class="flex items-center gap-2">
                <span class="led led-coral" aria-hidden="true"></span>
                <h2 class="text-sm font-medium text-ink">SpeakMess</h2>
              </div>
              <div class="flex items-center gap-4 text-xs text-muted tabular-nums">
                <span>Version 0.1.0</span>
                <span>Pre-launch</span>
              </div>
            </div>
            ${stackSpecs.map(([key, value]) => `
              <div class="spec-row">
                <span class="spec-key">${key}</span>
                <span class="spec-value">${value}</span>
              </div>
            `).join('')}
          </div>

          <div class="spec-plate">
            <div class="spec-head">
              <div class="flex items-center gap-2">
                <span class="led led-amber" aria-hidden="true"></span>
                <h2 class="text-sm font-medium text-ink">Still experimental</h2>
              </div>
              <span class="text-xs text-muted">Linux first</span>
            </div>
            ${experimentalItems.map(([key, value]) => `
              <div class="spec-row">
                <span class="spec-key">${key}</span>
                <span class="spec-value text-secondary">${value}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="page-section">
          <div class="next-panel">
            <div>
              <h2>Walk the signal path</h2>
              <p>See how one sentence travels from incoming call speech to your virtual microphone.</p>
            </div>
            <a class="pill pill-ink" data-link href="${paths.how}">See how it works</a>
          </div>
        </section>
      </div>
    </main>`
}
