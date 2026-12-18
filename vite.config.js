import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relativo para funcionar no GitHub Pages (priscillaamaral.github.io/jubart)
export default defineConfig({ plugins: [react()], base: './', build: { outDir: 'docs' } })
