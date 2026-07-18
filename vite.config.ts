import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// base './' works for both Vercel and GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'jsdom',
    // jsdom withholds localStorage on an opaque origin, which "about:blank" is.
    environmentOptions: { jsdom: { url: 'http://ali' } },
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
