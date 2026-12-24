import { useEffect, useState } from 'react'
import { api } from '../../api/axiosClient'

export function useHealth() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ state: 'checking' })

  useEffect(() => {
    const controller = new AbortController()
    async function check() {
      let state
      try {
        const { data } = await api.get('/health', { signal: controller.signal })
        state = data.status === 'UP' && data.service === 'placesync-backend'
          ? 'connected' : 'unexpected'
      } catch (error) {
        state = error.code === 'ECONNABORTED' ? 'timeout' : 'offline'
      }
      if (!controller.signal.aborted) setResult({ state, time: new Date() })
    }
    check()
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setResult({ state: 'checking' })
    setAttempt(value => value + 1)
  }
  return { ...result, retry }
}
