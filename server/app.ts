import express from 'express'
import { publicApi, adminApi, errorHandler } from './routes.js'
import { requireAuth } from './auth.js'
import { isNewDatabase } from './db.js'
import { seedCatalog } from './catalog.js'

if (isNewDatabase) seedCatalog()

export const app = express()
app.use(express.json())
app.use('/api', publicApi)
app.use('/api/admin', requireAuth, adminApi)
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})
app.use(errorHandler)
