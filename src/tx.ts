// TX57
import { useLocale } from './i18n'
import { setCur, tr } from './txdata'

export { tr }

export function useTx() {
  const { locale } = useLocale()
  setCur(locale)
  return tr
}
