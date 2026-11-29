import { useEffect, useState } from 'react'
import { fetchGameData } from '../services/dataDragon.js'

export function useGameData(resource) {
  const [request, setRequest] = useState({ loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadData() {
      try {
        const data = await fetchGameData(resource, controller.signal)
        if (!controller.signal.aborted) setRequest({ data })
      } catch (error) {
        if (!controller.signal.aborted) setRequest({ error: error.message })
      }
    }

    loadData()
    return () => controller.abort()
  }, [resource, attempt])

  function retry() {
    setRequest({ loading: true })
    setAttempt((previous) => previous + 1)
  }

  return { ...request, retry }
}
