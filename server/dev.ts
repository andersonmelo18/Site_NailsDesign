import { once } from 'node:events'
import { createServer } from 'vite'
import { app } from './app.js'
import { db } from './db.js'

// Um único comando inicia frontend e API para desenvolvimento/apresentação.
const port = Number(process.env.PORT ?? 3001)
const api = app.listen(port, '127.0.0.1')
await once(api, 'listening')
const vite = await createServer({
  server: { proxy: { '/api': `http://127.0.0.1:${port}` } },
})
try {
  await vite.listen()
  console.log(`API: http://127.0.0.1:${port}/api/health`)
  vite.printUrls()
} catch (error) {
  await vite.close()
  api.close()
  db.close()
  throw error
}

let closing = false
async function close() {
  if (closing) return
  closing = true
  await vite.close()
  await new Promise<void>((resolve, reject) =>
    api.close((error) => (error ? reject(error) : resolve())),
  )
  db.close()
}
process.once('SIGINT', () => {
  void close()
})
process.once('SIGTERM', () => {
  void close()
})
