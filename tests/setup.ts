import { createServer } from 'vite'
import { once } from 'node:events'

// Run Vite in this process so Windows does not need to terminate an npm process tree.
export default async function setup() {
  process.env.NAILS_DB_PATH = ':memory:'
  process.env.ADMIN_TOKEN = 'test-admin-only'
  const { app } = await import('../server/app.js')
  const { db } = await import('../server/db.js')
  const api = app.listen(0, '127.0.0.1')
  await once(api, 'listening')
  const address = api.address()
  if (!address || typeof address === 'string') throw new Error('API de testes indisponível')
  const server = await createServer({
    server: {
      host: '127.0.0.1',
      port: 4175,
      strictPort: true,
      proxy: { '/api': `http://127.0.0.1:${address.port}` },
    },
  })
  const close = async () => {
    await server.close()
    await new Promise<void>((resolve, reject) =>
      api.close((error) => (error ? reject(error) : resolve())),
    )
    db.close()
  }
  try {
    await server.listen()
  } catch (error) {
    await close()
    throw error
  }
  return close
}
