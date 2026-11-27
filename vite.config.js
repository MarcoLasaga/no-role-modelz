import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The tailwindcss() plugin is all Tailwind v4 needs. No separate config file.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})