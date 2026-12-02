import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './index.css'
import App from './App'
import { loadStore } from './lib/store'
import { getLang } from './lib/i18n'

document.documentElement.lang = getLang()
loadStore().then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>))
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch(() => {})
