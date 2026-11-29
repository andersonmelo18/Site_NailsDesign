import { useId } from 'react'
import Alert from '@mui/material/Alert'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { useWeather } from '../hooks/useWeather'

interface WeatherCardProps {
  titulo: string
  latitude: number
  longitude: number
}

export default function WeatherCard({ titulo, latitude, longitude }: WeatherCardProps) {
  const titleId = useId()
  const weather = useWeather(latitude, longitude)

  return (
    <Card
      component="section"
      variant="outlined"
      aria-labelledby={titleId}
      sx={{ backgroundColor: 'background.default', minWidth: 0, py: 0 }}
    >
      <CardContent>
        <Typography id={titleId} component="h2" variant="h6" gutterBottom>
          {titulo}
        </Typography>
        {weather.status === 'loading' && (
          <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CircularProgress size={20} aria-hidden="true" />
            <Typography>Carregando o clima…</Typography>
          </div>
        )}
        {weather.status === 'error' && <Alert severity="warning">{weather.message}</Alert>}
        {weather.status === 'success' && (
          <div role="status">
            <Typography component="p" variant="h4">
              {weather.data.temperaturaAtual} °C
            </Typography>
            <Typography>{weather.data.descricao}</Typography>
            <Typography>Sensação térmica: {weather.data.sensacaoTermica} °C</Typography>
            <Typography sx={{ mt: 1 }}>
              {weather.data.precisaLevarGuardaChuva
                ? 'Está chovendo na região. Leve um guarda-chuva para sua visita.'
                : 'Sem precipitação no momento. Confira o tempo novamente antes de sair.'}
            </Typography>
          </div>
        )}
        <Typography component="p" variant="caption" sx={{ display: 'block', mt: 2 }}>
          Condições atuais · Fonte:{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
            Open-Meteo
          </a>
        </Typography>
      </CardContent>
    </Card>
  )
}
