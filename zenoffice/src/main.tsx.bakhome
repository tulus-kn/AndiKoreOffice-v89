import { applyScale, getScale } from './uiScale'
import { createRoot } from 'react-dom/client'
import App from './App'
import { LocaleProvider } from './i18n'
import './styles.css'
try { localStorage.setItem('oo-web-local-lang', 'en') } catch {}

createRoot(document.getElementById('root')!).render(
  <LocaleProvider>
    <App />
  </LocaleProvider>
)
applyScale(getScale())
