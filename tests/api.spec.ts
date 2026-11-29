import { expect, test } from '@playwright/test'

test('API real entrega catálogo, valida entrada e protege administração', async ({
  request,
  page,
}) => {
  const health = await request.get('/api/health')
  expect(health.ok()).toBe(true)
  expect(await health.json()).toMatchObject({ ok: true })
  for (const resource of ['services', 'colors', 'styles', 'testimonials']) {
    const response = await request.get(`/api/${resource}`)
    expect(response.ok()).toBe(true)
    expect((await response.json()).length).toBeGreaterThan(0)
  }
  expect((await request.get('/api/admin/bookings')).status()).toBe(401)
  expect((await request.post('/api/bookings', { data: {} })).status()).toBe(400)

  const headers = { Authorization: 'Bearer test-admin-only' }
  const name = `Serviço de teste ${test.info().project.name}`
  const created = await request.post('/api/admin/services', {
    headers,
    data: { name, description: 'Validação da integração', price: 'R$ 50', duration: 30 },
  })
  expect(created.status()).toBe(201)
  const { id } = await created.json()
  try {
    await page.goto('/servicos')
    await expect(page.getByRole('listitem').filter({ hasText: name })).toBeVisible()
    await expect(page.locator('.status-note-error')).toHaveCount(0)
    const changed = await request.patch(`/api/admin/services/${id}`, {
      headers,
      data: { name, description: 'Descrição atualizada', price: 'R$ 55', duration: 40 },
    })
    expect(changed.ok()).toBe(true)
    expect(await changed.json()).toMatchObject({ price: 'R$ 55', duration: 40 })
  } finally {
    expect((await request.delete(`/api/admin/services/${id}`, { headers })).status()).toBe(204)
  }
})

test('catálogo mantém conteúdo e informa falha da API', async ({ page }) => {
  await page.route('**/api/colors', (route) =>
    route.fulfill({ status: 503, json: { error: 'Serviço indisponível' } }),
  )
  await page.goto('/cores')
  await expect(page.getByRole('status')).toContainText('Serviço indisponível')
  await expect(page.getByRole('button', { name: /Vinho Profundo/ })).toBeVisible()
})

test('painel autentica, carrega suas páginas e encerra a sessão', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/admin')
  await expect(page).toHaveURL('/admin/login')
  await page.getByLabel('Token de acesso', { exact: true }).fill('test-admin-only')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).toHaveURL('/admin/bookings')
  const navigation = page.getByRole('navigation', { name: 'Navegação do painel' })
  for (const name of ['Agendamentos', 'Contatos', 'Conteúdo']) {
    await navigation.getByRole('link', { name, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
    await expect(page.getByRole('status').filter({ hasText: 'Carregando' })).toHaveCount(0)
    await expect(page.locator('.status-note-error')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await expect(page.getByText('Manicure tradicional', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Sair', exact: true }).click()
  await expect(page).toHaveURL('/admin/login')
  expect(errors).toEqual([])
})
