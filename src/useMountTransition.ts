import { useEffect, useState } from 'react'

export function useMountTransition(active: boolean, ms = 200) {
  const [mounted, setMounted] = useState(active)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (active) {
      setMounted(true)
      const tm = setTimeout(() => setVisible(true), 20)
      return () => clearTimeout(tm)
    }
    setVisible(false)
    const tm = setTimeout(() => setMounted(false), ms)
    return () => clearTimeout(tm)
  }, [active, ms])
  return { mounted, visible }
}
