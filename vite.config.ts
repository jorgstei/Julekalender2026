/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site from /<repo-name>/. Change this if the repo is renamed.
export default defineConfig({
  base: '/Julekalender2026/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
