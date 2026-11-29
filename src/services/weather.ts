export interface WeatherData {
  temperaturaAtual: number
  sensacaoTermica: number
  descricao: string
  precisaLevarGuardaChuva: boolean
}
interface OpenMeteoResponse {
  current: {
    temperature_2m: number
    apparent_temperature: number
    weather_code: number
    precipitation: number
  }
}
function isWeatherResponse(value: unknown): value is OpenMeteoResponse {
  if (typeof value !== 'object' || value === null || !('current' in value)) return false
  const current = value.current
  if (typeof current !== 'object' || current === null) return false
  const fields = current as Record<string, unknown>
  return (
    ['temperature_2m', 'apparent_temperature', 'weather_code', 'precipitation'].every(
      (key) => typeof fields[key] === 'number' && Number.isFinite(fields[key]),
    ) &&
    Number.isInteger(fields.weather_code) &&
    Number(fields.weather_code) >= 0 &&
    Number(fields.precipitation) >= 0
  )
}
function descreverCodigoDoTempo(codigo: number): string {
  if (codigo === 0) return 'Céu limpo'
  if ([1, 2, 3].includes(codigo)) return 'Parcialmente nublado'
  if ([45, 48].includes(codigo)) return 'Neblina'
  if ([51, 53, 55, 56, 57].includes(codigo)) return 'Garoa'
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) return 'Chuva'
  if ([95, 96, 99].includes(codigo)) return 'Tempestade'
  return 'Tempo variável'
}

export async function getWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,precipitation',
    timezone: 'America/Sao_Paulo',
  })

  let response: Response
  try {
    const timeout = AbortSignal.timeout(10_000)
    response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch {
    throw new Error('Não foi possível conectar ao serviço de previsão do tempo.')
  }

  if (!response.ok) {
    throw new Error(
      `O serviço de previsão do tempo respondeu com erro (status ${response.status}).`,
    )
  }

  let dados: unknown
  try {
    dados = await response.json()
  } catch {
    throw new Error('O serviço de previsão do tempo não retornou dados válidos.')
  }

  if (!isWeatherResponse(dados)) {
    throw new Error('O serviço de previsão do tempo não retornou dados válidos.')
  }

  return {
    temperaturaAtual: Math.round(dados.current.temperature_2m),
    sensacaoTermica: Math.round(dados.current.apparent_temperature),
    descricao: descreverCodigoDoTempo(dados.current.weather_code),
    precisaLevarGuardaChuva: dados.current.precipitation > 0,
  }
}
