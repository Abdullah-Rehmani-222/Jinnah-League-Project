// One-off: moves files that were uploaded while developing locally (backend/uploads/*) into the production
// storage and rewrites media_assets.file_url, so existing gallery/sponsor/slide images keep working.
//
//   STORAGE_DRIVER=vercel-blob BLOB_READ_WRITE_TOKEN=... DATABASE_URL=<neon pooled> node scripts/migrate-uploads.js [uploads-dir]
//
// Safe to re-run: rows that already point at the new storage are skipped; nothing is deleted.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { prisma } from '../src/config/database.js'
import { env } from '../src/config/environment.js'
import { getStorage } from '../src/utils/storage/index.js'

if (env.STORAGE_DRIVER === 'local') {
  console.error('Set STORAGE_DRIVER=vercel-blob (or s3) so the files have somewhere permanent to go.')
  process.exit(1)
}
const dir = path.resolve(process.argv[2] ?? 'uploads')
const storage = await getStorage()
// Old rows look like http://localhost:5000/uploads/<uuid>.jpg ; new storage URLs never contain "/uploads/".
const rows = await prisma.mediaAsset.findMany({ where: { fileUrl: { contains: '/uploads/' } } })
console.log(`${rows.length} media row(s) still point at /uploads/ - source folder: ${dir}`)

let moved = 0
for (const row of rows) {
  try {
    const buffer = await readFile(path.join(dir, row.fileName))
    const { url } = await storage.put({ key: row.fileName, buffer, mimeType: row.mimeType })
    await prisma.mediaAsset.update({ where: { id: row.id }, data: { fileUrl: url } })
    moved++
    console.log(`  ok      ${row.fileName} -> ${url}`)
  } catch (err) {
    console.log(`  SKIPPED ${row.fileName}: ${err.code === 'ENOENT' ? 'file not found in the uploads folder (re-upload it in the CMS)' : err.message}`)
  }
}
console.log(`Done: ${moved}/${rows.length} migrated.`)
await prisma.$disconnect()
