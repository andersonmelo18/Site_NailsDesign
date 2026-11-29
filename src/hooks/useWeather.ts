import { useEffect, useState } from 'react'
import { getWeather, type WeatherData } from '../services/weather'

type WeatherState =
  | { status: 'loading' }
  | { status: 'success'; data: WeatherData }
  | { status: 'error'; message: string }

export function useWeather(latitude: number, longitude: number): WeatherState {
  // Não mostra o clima da localização anterior enquanto a nova carrega.
  const key = `${latitude},${longitude}`
  const [result, setResult] = useState<{ key: string; state: WeatherState } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getWeather(latitude, longitude, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, state: { status: 'success', data } })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            state: {
              status: 'error',
              message:
                error instanceof Error ? error.message : 'Não foi possível carregar o clima.',
            },
          })
      })
    // Cancela a requisição ao sair da página ou mudar as coordenadas.
    return () => controller.abort()
  }, [latitude, longitude, key])

  return result?.key === key ? result.state : { status: 'loading' }
}
