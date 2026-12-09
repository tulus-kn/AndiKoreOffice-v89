import { applyScale } from './uiScale'
import { installFileIntercept } from './fileIntercept'
import { installSaveAs } from './saveAs'
import { installNoAutoKbd } from './zoNoAutoKbd'
import { installNativePick } from './zoNativePick'
import { installPluginClean } from './zoPluginClean'
import { createRoot } from 'react-dom/client'
import App from './App'
import { LocaleProvider } from './i18n'
import './styles.css'
// FIX61: bahasa tidak lagi dipaksa ke en saat start

createRoot(document.getElementById('root')!).render(
  <LocaleProvider>
    <App />
  </LocaleProvider>
)
applyScale(1)
installFileIntercept(window)
installSaveAs(window)
installNoAutoKbd(window)
installNativePick(window)
installPluginClean(window)
