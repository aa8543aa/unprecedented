import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages의 하위 경로(/unprecedented/)에서도 파일을 찾도록 상대 경로를 쓴다
  base: './',
  plugins: [react()],
})
