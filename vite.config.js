import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 로 두면 빌드 결과(dist)를 어느 경로에 올려도 정적 페이지로 동작합니다.
export default defineConfig({
  plugins: [react()],
  base: './',
})
