# SpeakMess pre-launch website

A four-page static website built with Vite and Tailwind CSS v4. It is intended for GitHub Pages and does not require a backend.

## Pages

- `index.html` — product landing page
- `how-it-works.html` — product workflow
- `privacy.html` — documented data and microphone behavior
- `about.html` — project background and stack

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

## Build and preview

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy to GitHub Pages

1. Push this project to a GitHub repository's `main` branch.
2. Open repository **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. Push to `main` or run the **Deploy SpeakMess website** workflow manually.

The Vite config detects the GitHub repository name during Actions builds and sets the correct project-site base path. For a user/organization site (`owner.github.io`) it uses `/`.

## Update the GitHub repository link

The current links point to `https://github.com/devsdenepal/SpeakMess`. Change that URL in `src/main.js` if the repository slug differs.

## Brand asset

`src/assets/speakmess-logo.webp` is cropped from the supplied SpeakMess logo artwork.
