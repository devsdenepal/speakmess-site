import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1]
const owner = process.env.GITHUB_REPOSITORY?.split('/')[0]
const isUserSite = repository && owner && repository.toLowerCase() === `${owner.toLowerCase()}.github.io`
const base = process.env.GITHUB_ACTIONS && repository && !isUserSite ? `/${repository}/` : '/'

export default defineConfig({
  base,
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        home: 'index.html',
        howItWorks: 'how-it-works.html',
        privacy: 'privacy.html',
        about: 'about.html'
      }
    }
  }
})
