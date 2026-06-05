import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import VuePersianDatetimePicker from 'vue3-persian-datetime-picker'
import { registerSW } from 'virtual:pwa-register'

import App from './App.vue'

import router from './router'

// This will automatically update the service worker when a new version is available
registerSW({ immediate: true })

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.component('DatePicker', VuePersianDatetimePicker)

app.mount('#app')
