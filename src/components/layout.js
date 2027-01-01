export const base = import.meta.env.BASE_URL

export const paths = {
  home: `${base}`,
  how: `${base}how-it-works.html`,
  privacy: `${base}privacy.html`,
  about: `${base}about.html`,
}

export const icons = {
  play: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6.5 4.8v10.4L15 10 6.5 4.8Z" fill="currentColor"/></svg>',
}

export function brandMark(size = 'h-6') {
  return `
    <span class="inline-flex items-center gap-2">
      <svg viewBox="0 0 28 38" fill="none" aria-hidden="true" class="${size} w-auto">
        <rect x="0" y="0" width="28" height="38" rx="14" fill="#f04b2b"/>
        <circle cx="14" cy="14" r="6.8" fill="#12110f"/>
      </svg>
      <span class="text-base font-semibold text-ink">SpeakMess</span>
    </span>`
}

export function header(page) {
  const links = [
    ['Overview', 'home', `${paths.home}#top`],
    ['How it works', 'how', paths.how],
    ['Privacy', 'privacy', paths.privacy],
    ['About', 'about', paths.about],
  ]
  return `
    <div id="top" aria-hidden="true"></div>
    <div class="site-header">
      <header class="shell flex h-16 items-center justify-between gap-4">
        <a href="${paths.home}" data-link aria-label="SpeakMess home" class="flex shrink-0 items-center">
          ${brandMark('h-6')}
        </a>
        <nav class="desktop-nav flex items-center gap-8" aria-label="Primary">
          ${links.map(([label, key, href]) => `<a class="nav-link" data-link href="${href}" ${page === key && key !== 'home' ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
        </nav>
        <div class="flex items-center gap-2">
          <a class="pill pill-ink header-cta" data-link href="${paths.home}#desk">Try the desk</a>
          <details class="mobile-menu relative">
            <summary class="flex h-10 cursor-pointer list-none items-center rounded-full border border-line-strong bg-surface-card px-4 text-xs font-medium text-ink">Menu</summary>
            <nav class="absolute right-0 top-12 z-30 grid min-w-52 gap-1 rounded-2xl border border-line-strong bg-surface-card p-2" aria-label="Mobile">
              ${links.map(([label, key, href]) => `<a class="nav-link block rounded-xl px-3 py-2" data-link href="${href}" ${page === key && key !== 'home' ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
              <a class="pill pill-ink mt-1 w-full" data-link href="${paths.home}#desk">Try the desk</a>
            </nav>
          </details>
        </div>
      </header>
    </div>`
}

export function footer() {
  return `
    <footer class="site-footer">
      <div class="shell">
        <div class="grid gap-10 pb-12 pt-16 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            ${brandMark('h-7')}
            <p class="mt-4 max-w-xs text-sm leading-6 text-muted">A local voice-cloning meeting autopilot. Drafts the next line, speaks in your voice only when you take over.</p>
          </div>
          <div>
            <p class="text-xs font-medium text-ink">Product</p>
            <ul class="mt-4 space-y-3 text-sm">
              <li><a class="footer-link" data-link href="${paths.home}#desk">Try the desk</a></li>
              <li><a class="footer-link" data-link href="${paths.how}">How it works</a></li>
              <li><a class="footer-link" data-link href="${paths.home}#app-showcase">Inside the app</a></li>
            </ul>
          </div>
          <div>
            <p class="text-xs font-medium text-ink">Trust</p>
            <ul class="mt-4 space-y-3 text-sm">
              <li><a class="footer-link" data-link href="${paths.privacy}">Data zones</a></li>
              <li><a class="footer-link" data-link href="${paths.about}">Project status</a></li>
            </ul>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-line py-6 text-xs text-muted">
          <span>© ${new Date().getFullYear()} SpeakMess</span>
          <span class="flex items-center gap-2"><span class="led led-green"></span>Built local-first</span>
        </div>
      </div>
    </footer>`
}
