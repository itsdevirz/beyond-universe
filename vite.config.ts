import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/beyond-universe/',
  plugins: [react()],
  build: { target: 'es2022' },
})