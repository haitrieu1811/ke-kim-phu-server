import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'

import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class CleanupRefreshTokensCronjob implements OnModuleInit {
  private readonly logger = new Logger(CleanupRefreshTokensCronjob.name)

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.logger.log('Đã khởi tạo cronjob dọn dẹp refresh token hết hạn')
  }

  // Chạy lúc 02:00 (2h đêm) mỗi ngày theo giờ Việt Nam
  // (Khi test ở local có thể đổi tạm thành CronExpression.EVERY_MINUTE)
  @Cron(CronExpression.EVERY_DAY_AT_2AM, {
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  async handleCleanupExpiredRefreshTokens() {
    try {
      const result = await this.prisma.refreshToken.deleteMany({
        where: {
          expiresAt: {
            lt: new Date(),
          },
        },
      })

      if (result.count > 0) {
        this.logger.log(`Dọn dẹp refresh token hoàn tất: đã xóa ${result.count} token đã hết hạn.`)
      } else {
        this.logger.log('Dọn dẹp refresh token hoàn tất: không có token hết hạn cần xóa.')
      }
    } catch (error) {
      this.logger.error(
        `Dọn dẹp refresh token hết hạn thất bại: ${error instanceof Error ? error.message : String(error)}`,
      )
    }
  }
}
