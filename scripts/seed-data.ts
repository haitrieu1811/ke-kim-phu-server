import { ConfigService } from '@nestjs/config'

import { RoleName } from 'src/generated/prisma/enums.js'
import ENV_CONFIG from 'src/shared/config.js'
import { HashingService } from 'src/shared/services/hashing.service.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

const configService = new ConfigService(ENV_CONFIG)
const prisma = new PrismaService(configService)
const hashingService = new HashingService()

const DEFAULT_LANGUAGES = [
  { id: 'vi', name: 'Tiếng Việt' },
  { id: 'en', name: 'English' },
  { id: 'zh', name: '中文' },
] as const

export const seedAdminUser = async () => {
  const userCount = await prisma.user.count()
  if (userCount > 0) {
    await prisma.user.updateMany({
      where: { username: ENV_CONFIG.ADMIN_USERNAME },
      data: { role: RoleName.ADMIN },
    })
    console.log(`DB đã có ${userCount} user, đã đảm bảo tài khoản admin có vai trò ADMIN.`)
    return null
  }

  const hashedPassword = await hashingService.hash(ENV_CONFIG.ADMIN_PASSWORD)
  const adminUser = await prisma.user.create({
    data: {
      name: ENV_CONFIG.ADMIN_NAME,
      username: ENV_CONFIG.ADMIN_USERNAME,
      password: hashedPassword,
      role: RoleName.ADMIN,
    },
  })

  console.log(`Đã tạo tài khoản admin: ${adminUser.username}`)
  return adminUser
}

export const seedLanguages = async () => {
  const languageCount = await prisma.language.count()
  if (languageCount > 0) {
    console.log(`DB đã có ${languageCount} ngôn ngữ, bỏ qua khởi tạo ngôn ngữ.`)
    return []
  }

  const languages = await Promise.all(
    DEFAULT_LANGUAGES.map((lang) =>
      prisma.language.create({
        data: lang,
      }),
    ),
  )

  console.log(`Đã khởi tạo ${languages.length} ngôn ngữ: ${languages.map((l) => l.name).join(', ')}`)
  return languages
}

const main = async () => {
  await seedAdminUser()
  await seedLanguages()
}

main()
  .catch((error) => {
    console.error('Lỗi khi seed dữ liệu:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
