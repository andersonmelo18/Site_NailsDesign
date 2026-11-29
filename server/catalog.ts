import { colors, shapes, services, testimonials } from '../src/data/catalog.ts'
import { db } from './db.js'

// Preenche apenas tabelas vazias; preserva alterações, contatos e agendamentos.
export const seedCatalog = db.transaction(() => {
  const isEmpty = (table: string) =>
    (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n === 0
  if (isEmpty('services')) {
    const insert = db.prepare(
      'INSERT INTO services (name, description, price, duration) VALUES (?, ?, ?, ?)',
    )
    for (const item of services) insert.run(item.name, item.description, item.price, item.duration)
  }
  if (isEmpty('colors')) {
    const insert = db.prepare(
      'INSERT INTO colors (name, hex, description, image) VALUES (?, ?, ?, ?)',
    )
    for (const item of colors)
      insert.run(
        item.name,
        item.gradient?.match(/#[0-9a-fA-F]{6}/)?.[0] ?? '#000000',
        item.description,
        item.image ?? null,
      )
  }
  if (isEmpty('styles')) {
    const insert = db.prepare('INSERT INTO styles (name, description, image) VALUES (?, ?, ?)')
    for (const item of shapes) insert.run(item.name, item.description, item.image ?? null)
  }
  if (isEmpty('testimonials')) {
    const insert = db.prepare('INSERT INTO testimonials (author, text, rating) VALUES (?, ?, ?)')
    for (const item of testimonials) insert.run(item.author, item.text, item.rating)
  }
})
