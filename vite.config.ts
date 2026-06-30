/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { browserslistToTargets } from 'lightningcss'
import browserslist from 'browserslist'

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url))

// Storybook automatically sets this during `storybook dev` and `storybook build`
const isStorybook = !!process.env.STORYBOOK

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
const vitePWAConfig = VitePWA({
  // I ADDED THE BELOW FOR NOTIFI FEATURE 🅰️🅰️🅰️
  strategies: 'injectManifest',
  srcDir: 'src',
  filename: 'sw.ts',
  injectManifest: {
    injectionPoint: 'self.__WB_MANIFEST',
  },
  // ------------------------------------------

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
        src: 'maskable-icon-512x512.png',
        // Create this with extra padding!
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
  plugins: [vue(), vueDevTools(), tailwindcss(), !isStorybook && vitePWAConfig], // 👈 skip PWA during Storybook builds
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: 'chromium',
              },
            ],
          },
        },
      },
    ],
  },
  css: {
    transformer: 'lightningcss', // converts oklch → rgb during dev and build
    lightningcss: {
      targets: browserslistToTargets(browserslist('>= 0.25%')), // target browsers with >= 0.25% global usage (resolves to Chrome 103+)
    },
  },
  build: {
    cssMinify: 'lightningcss', // use lightningcss instead of esbuild for CSS minification
  },
})
