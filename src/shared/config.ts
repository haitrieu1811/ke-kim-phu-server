import { config } from 'dotenv'
import fs from 'fs'
import path from 'path'
import z from 'zod'

config({
  path: '.env',
})

if (!fs.existsSync(path.resolve('.env'))) {
  console.log('Không tìm thấy file .env')
  process.exit(1)
}

const configSchema = z.object({
  DATABASE_URL: z.string(),

  PORT: z.string(),
})

const configSafeParse = configSchema.safeParse(process.env)

if (!configSafeParse.success) {
  console.log('Cung cấp biến môi trường không hợp lệ.')
  console.error(configSafeParse.error)
  process.exit(1)
}

const ENV_CONFIG = configSafeParse.data

export default ENV_CONFIG
