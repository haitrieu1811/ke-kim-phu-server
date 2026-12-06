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
  CLIENT_BASE_URL: z.string(),

  ACCESS_TOKEN_SECRET: z.string(),
  ACCESS_TOKEN_EXPIRES_IN: z.string(),
  REFRESH_TOKEN_SECRET: z.string(),
  REFRESH_TOKEN_EXPIRES_IN: z.string(),
  ADMIN_NAME: z.string(),
  ADMIN_USERNAME: z.string(),
  ADMIN_PASSWORD: z.string(),
})

const configSafeParse = configSchema.safeParse(process.env)

if (!configSafeParse.success) {
  console.log('Cung cấp biến môi trường không hợp lệ.')
  console.error(configSafeParse.error)
  process.exit(1)
}

const ENV_CONFIG = configSafeParse.data

export default ENV_CONFIG
