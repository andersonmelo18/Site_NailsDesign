import { expect, test } from '@playwright/test'

const endpoint = 'https://api.open-meteo.com/**'
const current = {
  temperature_2m: 28.4,
  apparent_temperature: 31.2,
  weather_code: 61,
  precipitation: 1.2,
}

test('clima mostra carregamento e dados da API nas duas páginas', async ({ page }) => {
  for (const path of ['/agendamento', '/localizacao']) {
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route(endpoint, async (route) => {
      await gate
      await route.fulfill({ json: { current } }).catch(() => {})
    })
    await page.goto(path)
    try {
      await expect(page.getByText('Carregando o clima…')).toBeVisible()
    } finally {
      release()
    }
    const card = page.getByRole('region', { name: /Previsão do tempo|Como está o tempo/ })
    await expect(card.getByText('28 °C', { exact: true })).toBeVisible()
    await expect(card.getByText('Sensação térmica: 31 °C')).toBeVisible()
    await expect(card.getByText('Chuva', { exact: true })).toBeVisible()
    await expect(card.getByText(/Leve um guarda-chuva/)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.unroute(endpoint)
  }
})

for (const scenario of [
  'rede',
  'http',
  'sem current',
  'campo ausente',
  'tipo incorreto',
  'json inválido',
] as const) {
  test(`clima trata erro: ${scenario}`, async ({ page }) => {
    await page.route(endpoint, (route) => {
      if (scenario === 'rede') return route.abort('failed')
      if (scenario === 'http') return route.fulfill({ status: 503, json: { error: true } })
      if (scenario === 'json inválido')
        return route.fulfill({ body: '{', contentType: 'application/json' })
      const json =
        scenario === 'sem current'
          ? {}
          : {
              current: {
                ...current,
                apparent_temperature: scenario === 'campo ausente' ? undefined : '31 graus',
              },
            }
      return route.fulfill({ json })
    })
    await page.goto('/agendamento')
    const card = page.getByRole('region', { name: 'Previsão do tempo em Cabedelo' })
    await expect(card.getByRole('alert')).toContainText(
      scenario === 'rede'
        ? 'Não foi possível conectar'
        : scenario === 'http'
          ? 'status 503'
          : 'dados válidos',
    )
    await expect(card).not.toContainText('NaN')
    await expect(page.getByRole('link', { name: 'Chamar no WhatsApp' })).toBeVisible()
  })
}
