import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.join(fileURLToPath(import.meta.url), '..', '..')
const assets = path.join(
  process.env.SERVICE_ASSETS_DIR ??
    'C:\\Users\\Angelo\\.cursor\\projects\\c-thai-massage\\assets',
)
const outDir = path.join(root, 'public', 'images', 'services')

const map = {
  'automated-massage-chair.webp':
    'Golden_Thai-Inspired_Spa_Reception-6-002117fe-d373-428d-999d-25351d432c37.jpg',
  'traditional-thai-massage.webp':
    'Thai-Inspired_Tropical_Spa_Massage-1-d43bb951-1a12-4332-9cb0-c3442ce44a66.jpg',
  'full-body-oil-massage.webp':
    'Serene_Tropical_Spa_Massage-2-024aad97-4920-49c7-835f-75a403377e36.jpg',
  'hot-stone-massage.webp':
    'Warm_Tropical_Hot_Stone_Massage-3-841b4418-ace8-414e-92d9-16677b3c7f0c.jpg',
  'herbal-compress-massage.webp':
    'Tranquil_Herbal_Compress_Spa_Massage-4-6e6bbfab-d5f6-49d1-a58b-b2ad4dc724fe.jpg',
  'foot-reflexology.webp':
    'Tranquil_Tropical_Spa_Foot_Massage-5-cbd80b17-7724-43e0-b7fb-48b339a100ff.jpg',
  'head-and-scalp-massage.webp':
    'Tranquil_Tropical_Spa_Retreat-5-1cde62b6-4f65-4bfe-8e4d-e9df29d0ed47.jpg',
  'back-and-shoulder-massage.webp':
    'Serene_Thai-Inspired_Spa_Retreat-2-1591fcdb-ed47-41a0-9839-d7275efb14bf.jpg',
  'aromatherapy-massage.webp':
    'Tropical_Thai_Herbal_Spa_Still_Life-3-81ca75ea-86d1-4446-b57e-23cfe5deb91c.jpg',
  'thai-stretching-massage.webp':
    'Golden_Hour_Tropical_Spa_Pavilion-4-0b70f967-a048-43ed-899b-a0856bf3d287.jpg',
  'hand-massage.webp':
    'Warm_Spa_Still_Life_with_Tropical_Botanicals-6-a612e9ac-cb2b-44a3-8634-690dcf14df35.jpg',
  'spa-wellness-essentials.webp':
    'Tranquil_Tropical_Spa_Courtyard-687c25c3-dc51-4052-9fce-a7191bf20271.jpg',
}

fs.mkdirSync(outDir, { recursive: true })

for (const [outName, inName] of Object.entries(map)) {
  const input = path.join(assets, inName)
  const output = path.join(outDir, outName)
  if (!fs.existsSync(input)) {
    console.error('missing', input)
    process.exitCode = 1
    continue
  }
  await sharp(input)
    .rotate()
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 84, effort: 4 })
    .toFile(output)
  console.log('wrote', outName)
}