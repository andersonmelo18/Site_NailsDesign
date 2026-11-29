import { seedCatalog } from './catalog.js'
import { db } from './db.js'

try {
  seedCatalog()
  const counts = ['services', 'colors', 'styles', 'testimonials'].map(
    (table) => (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n,
  )
  console.log(
    `Catálogo: ${counts.join(', ')} registros (services, colors, styles, testimonials). Dados existentes preservados.`,
  )
} finally {
  db.close()
}
