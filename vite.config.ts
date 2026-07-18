import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' works for both Vercel and GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: './',
})
