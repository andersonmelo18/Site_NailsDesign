import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/client'

export type LoadStatus = 'loading' | 'ready' | 'error'

interface ApiResource<T> {
  data: T
  status: LoadStatus
  error: unknown
  message: string | null
  reload: () => void
}

export function useApiResource<T>(load: () => Promise<T>, fallback: T): ApiResource<T> {
  const [data, setData] = useState<T>(fallback)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [error, setError] = useState<unknown>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    load()
      .then((result) => {
        if (!active) return
        setData(result)
        setError(null)
        setStatus('ready')
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause)
        setStatus('error')
      })
    return () => {
      active = false
    }
  }, [load, version])

  const reload = useCallback(() => {
    setStatus('loading')
    setVersion((value) => value + 1)
  }, [])

  return { data, status, error, message: error === null ? null : getErrorMessage(error), reload }
}
