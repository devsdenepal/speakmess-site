import { paths } from '../components/layout.js'

const localItems = [
  ['Voice reference clip', 'Stored in your user application data directory across launches and replaced only from Settings.'],
  ['Microphone & speaker audio', 'Capture starts off on launch. Voice detection and speech recognition run locally on your machine.'],
  ['Cloned voice output', "Generated locally and routed straight to your machine's virtual microphone and headphones."],
  ['Credentials & app settings', 'Stored locally with owner-only file permissions and never exposed by the app.'],
]

export function privacy() {
  return `
    <main id="main-content" tabIndex="-1" class="outline-none">
      <div class="shell">
        <section class="page-hero">
          <h1 class="page-title">Your voice<br />stays home</h1>
          <p class="page-lede">Two physical data zones. Voice audio stays on your computer. Only transcript text goes out when you ask your model provider to draft a reply.</p>
        </section>

        <section class="privacy-grid page-section">
          <article class="zone-card stage privacy-local">
            <div>
              <h2 class="zone-title">Local by<br />default</h2>
              <div class="data-rows">
                ${localItems.map(([title, copy]) => `
                  <div class="data-row">
                    <h3>${title}</h3>
                    <p>${copy}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </article>

          <div class="privacy-side">
            <article class="zone-card zone-card-light privacy-out">
              <div>
                <h2 class="zone-title">One line goes<br />out, on request</h2>
                <div class="data-rows">
                  <div class="data-row">
                    <h3>Recent transcript text to your model provider</h3>
                    <p>When you trigger Autopilot or request a draft, recent transcript text is sent to the model provider you configure so it can predict a reply.</p>
                  </div>
                  <div class="data-row">
                    <h3>No hosted SpeakMess cloud</h3>
                    <p>SpeakMess does not run a central server. Your voice sample and raw audio never leave your computer, and neither does the synthesized output.</p>
                  </div>
                </div>
              </div>
            </article>

            <article class="boundary-card">
              <div>
                <h2 class="flex items-center gap-2 text-sm font-medium text-ink">
                  <span class="led led-amber" aria-hidden="true"></span>
                  Crosses the boundary
                </h2>
                <p class="mt-2 text-sm leading-6 text-secondary">Only recent transcript text leaves the device, and only when a reply draft is requested.</p>
              </div>
              <ul class="boundary-list">
                <li><span class="led led-green" aria-hidden="true"></span><span>Voice reference, call audio, cloned output and app settings · local</span></li>
                <li><span class="led led-amber" aria-hidden="true"></span><span>Recent transcript text · to your model provider on request</span></li>
              </ul>
            </article>
          </div>
        </section>

        <section class="page-section">
          <div class="next-panel">
            <div>
              <h2>Read the project status</h2>
              <p>Current version and what still counts as experimental.</p>
            </div>
            <a class="pill pill-ink" data-link href="${paths.about}">About SpeakMess</a>
          </div>
        </section>
      </div>
    </main>`
}
