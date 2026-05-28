import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

import tailwindcss from '@tailwindcss/vite'

import { VitePWA } from 'vite-plugin-pwa'
const vitePWAConfig = VitePWA({
  registerType: 'autoUpdate',
  includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
  manifest: {
    name: 'کی توشه | مدیریت باشگاه',
    short_name: 'کی توشه؟',
    description: 'سامانه هوشمند مدیریت باشگاه',
    theme_color: '#191E24',
    background_color: '#191E24',
    display: 'standalone',
    start_url: '.',
    lang: 'fa-IR',
    dir: 'rtl',
    icons: [
      {
        src: 'pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any', // Standard icon
      },
      {
        src: 'pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: 'maskable-icon-512x512.png', // Create this with extra padding!
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    screenshots: [
      {
        src: 'screenshot-mobile.png',
        sizes: '390x844',
        type: 'image/png',
        form_factor: 'narrow',
        label: 'Kitoosheh Mobile View',
      },
      {
        src: 'screenshot-desktop.png',
        sizes: '1920x1080',
        type: 'image/png',
        form_factor: 'wide',
        label: 'Kitoosheh Desktop View',
      },
    ],
    display_override: ['window-controls-overlay', 'standalone'],
    protocol_handlers: [
      {
        protocol: 'web+kitoosheh',
        url: '/?data=%s',
      },
    ],
  },
})


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    tailwindcss(),
    vitePWAConfig
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
