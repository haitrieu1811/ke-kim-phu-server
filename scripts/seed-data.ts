import { ConfigService } from '@nestjs/config'

import { RoleName } from 'src/generated/prisma/enums.js'
import ENV_CONFIG from 'src/shared/config.js'
import { toSlug } from 'src/shared/helpers/slug.helper.js'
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

export const backfillSlugs = async () => {
  const prods = await prisma.product.findMany({
    where: { slug: null },
    include: { translations: true },
  })
  for (const p of prods) {
    const vi =
      p.translations.find((t) => t.languageId === 'vi')?.name ||
      p.translations[0]?.name ||
      'san-pham'
    const base = toSlug(vi) || 'san-pham'
    let candidate = base
    let counter = 1
    while (await prisma.product.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${counter++}`
    }
    await prisma.product.update({ where: { id: p.id }, data: { slug: candidate } })
  }

  const posts = await prisma.post.findMany({
    where: { slug: null },
    include: { translations: true },
  })
  for (const p of posts) {
    const vi =
      p.translations.find((t) => t.languageId === 'vi')?.title ||
      p.translations[0]?.title ||
      'bai-viet'
    const base = toSlug(vi) || 'bai-viet'
    let candidate = base
    let counter = 1
    while (await prisma.post.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${counter++}`
    }
    await prisma.post.update({ where: { id: p.id }, data: { slug: candidate } })
  }

  if (prods.length > 0 || posts.length > 0) {
    console.log(`Đã tạo slug cho ${prods.length} sản phẩm và ${posts.length} bài viết.`)
  }
}

const main = async () => {
  await seedAdminUser()
  await seedLanguages()
  await backfillSlugs()
}

main()
  .catch((error) => {
    console.error('Lỗi khi seed dữ liệu:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
