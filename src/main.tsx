import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

// Neue Versionen ohne Zutun übernehmen: Sobald der neue Service Worker aktiv ist,
// lädt sich die App einmal selbst neu (registerType 'autoUpdate' in vite.config.ts).
registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return

    const checkForUpdate = () => {
      if (navigator.onLine) registration.update().catch(() => {})
    }

    // Eine installierte PWA wird meist nur aus dem Hintergrund geholt statt neu geladen –
    // dann sucht der Browser von sich aus nicht nach Updates.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkForUpdate()
    })
    setInterval(checkForUpdate, 60 * 60 * 1000)
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
