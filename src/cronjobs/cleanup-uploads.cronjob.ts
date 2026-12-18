import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import fs from 'fs'
import path from 'path'

import { UPLOAD_DIR } from 'src/routes/media/media.constant.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

// Không xóa file mới tải lên trong vòng 1 giờ gần nhất (tránh xóa nhầm ảnh đang soạn thảo chưa kịp lưu)
const GRACE_PERIOD_MS = 60 * 60 * 1000

const MEDIA_STATIC_REGEX = /\/media\/static\/([^\s"'<>\\?&#)]+)/g

@Injectable()
export class CleanupUploadsCronjob implements OnModuleInit {
  private readonly logger = new Logger(CleanupUploadsCronjob.name)

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.logger.log(`Đã khởi tạo cronjob dọn dẹp ảnh thừa | uploadDir=${UPLOAD_DIR}`)
  }

  private extractFilenamesFromText(text: string | null | undefined, target: Set<string>) {
    if (!text) return

    // Trích xuất tất cả đường dẫn /media/static/<filename> trong URL hoặc nội dung HTML
    MEDIA_STATIC_REGEX.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = MEDIA_STATIC_REGEX.exec(text)) !== null) {
      const raw = match[1]
      if (!raw) continue
      try {
        target.add(path.basename(decodeURIComponent(raw)))
      } catch {
        target.add(path.basename(raw))
      }
    }
  }

  private extractFilenameFromUrl(url: string | null | undefined, target: Set<string>) {
    if (!url) return
    this.extractFilenamesFromText(url, target)

    // Dự phòng nếu giá trị lưu trực tiếp tên file hoặc đường dẫn không có prefix /media/static/
    const clean = url.split(/[?#]/)[0]
    if (clean) {
      try {
        target.add(path.basename(decodeURIComponent(clean)))
      } catch {
        target.add(path.basename(clean))
      }
    }
  }

  private async collectUsedFilenames(): Promise<Set<string>> {
    const used = new Set<string>()

    const [products, productTranslations, posts, postTranslations, banners, users, contacts] = await Promise.all([
      this.prisma.product.findMany({
        select: { thumbnail: true, images: true },
      }),
      this.prisma.productTranslation.findMany({
        select: { description: true, specifications: true, features: true },
      }),
      this.prisma.post.findMany({
        select: { thumbnail: true },
      }),
      this.prisma.postTranslation.findMany({
        select: { content: true },
      }),
      this.prisma.banner.findMany({
        select: { imageUrl: true, darkImageUrl: true },
      }),
      this.prisma.user.findMany({
        select: { avatar: true },
      }),
      this.prisma.contactRequest.findMany({
        select: { imageUrl: true },
      }),
    ])

    for (const product of products) {
      this.extractFilenameFromUrl(product.thumbnail, used)
      if (product.images) {
        try {
          const parsed = JSON.parse(product.images) as unknown
          if (Array.isArray(parsed)) {
            for (const item of parsed) {
              if (typeof item === 'string') {
                this.extractFilenameFromUrl(item, used)
              }
            }
          } else {
            this.extractFilenamesFromText(product.images, used)
          }
        } catch {
          this.extractFilenamesFromText(product.images, used)
        }
      }
    }

    for (const tr of productTranslations) {
      this.extractFilenamesFromText(tr.description, used)
      this.extractFilenamesFromText(tr.specifications, used)
      this.extractFilenamesFromText(tr.features, used)
    }

    for (const post of posts) {
      this.extractFilenameFromUrl(post.thumbnail, used)
    }

    for (const tr of postTranslations) {
      this.extractFilenamesFromText(tr.content, used)
    }

    for (const banner of banners) {
      this.extractFilenameFromUrl(banner.imageUrl, used)
      this.extractFilenameFromUrl(banner.darkImageUrl, used)
    }

    for (const user of users) {
      this.extractFilenameFromUrl(user.avatar, used)
    }

    for (const contact of contacts) {
      this.extractFilenameFromUrl(contact.imageUrl, used)
    }

    return used
  }

  // Chạy lúc 01:00 (1h đêm) mỗi ngày theo giờ Việt Nam
  // (Khi test ở local có thể đổi tạm thành CronExpression.EVERY_MINUTE)
  @Cron(CronExpression.EVERY_DAY_AT_1AM, {
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  async handleCleanupUnusedUploads() {
    if (!fs.existsSync(UPLOAD_DIR)) {
      return
    }

    try {
      const usedFilenames = await this.collectUsedFilenames()
      const entries = await fs.promises.readdir(UPLOAD_DIR, { withFileTypes: true })
      const now = Date.now()

      let deletedCount = 0
      let freedBytes = 0

      for (const entry of entries) {
        if (!entry.isFile() || entry.name.startsWith('.')) {
          continue
        }

        if (usedFilenames.has(entry.name)) {
          continue
        }

        const fullPath = path.join(UPLOAD_DIR, entry.name)
        const stat = await fs.promises.stat(fullPath)

        // Bỏ qua file mới tải lên trong khoảng grace period
        if (now - stat.mtimeMs < GRACE_PERIOD_MS) {
          continue
        }

        await fs.promises.unlink(fullPath)
        deletedCount++
        freedBytes += stat.size
      }

      if (deletedCount > 0) {
        const freedMb = (freedBytes / (1024 * 1024)).toFixed(2)
        this.logger.log(
          `Dọn dẹp uploads hoàn tất: đã xóa ${deletedCount} ảnh không còn sử dụng (giải phóng ${freedMb} MB).`,
        )
      } else {
        this.logger.log('Dọn dẹp uploads hoàn tất: không có ảnh thừa cần xóa.')
      }
    } catch (error) {
      this.logger.error(`Dọn dẹp ảnh thừa thất bại: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
}
