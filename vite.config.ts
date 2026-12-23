import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** 행사장에 인터넷 · 서버가 없어도 index.html 을 두 번 눌러 열리게: 모듈 대신 보통 스크립트로 */
function openAsFile(): Plugin {
  return {
    name: 'open-as-file',
    enforce: 'post',
    transformIndexHtml: { order: 'post', handler: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"') },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), openAsFile()],
  build: { outDir: 'dist', emptyOutDir: true, modulePreload: false, rolldownOptions: { output: { format: 'iife' } } },
  server: { port: 5191 },
  preview: { port: 4174 },
});
