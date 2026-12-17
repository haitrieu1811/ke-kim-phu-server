import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import fs from 'fs'
import path from 'path'
import { pipeline } from 'stream/promises'
import zlib from 'zlib'

import { PrismaService } from 'src/shared/services/prisma.service.js'

const RETENTION_DAYS = 30

@Injectable()
export class BackupDBCronjob implements OnModuleInit {
  private readonly logger = new Logger(BackupDBCronjob.name)

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const { dbPath, backupDir } = this.getBackupConfig()
    this.logger.log(`Đã khởi tạo cronjob backup DB | dbPath=${dbPath} | backupDir=${backupDir}`)
  }

  private getBackupConfig() {
    let resolvedDbPath = process.env.BACKUP_DB_PATH

    if (!resolvedDbPath && process.env.DATABASE_URL?.startsWith('file:')) {
      const raw = process.env.DATABASE_URL.replace(/^file:/, '')
      resolvedDbPath = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw)
    }

    if (!resolvedDbPath) {
      const prodPath = '/home/trieu/data/production.db'
      resolvedDbPath =
        process.env.NODE_ENV === 'production' || fs.existsSync(prodPath)
          ? prodPath
          : path.resolve(process.cwd(), 'dev.db')
    }

    const backupDir =
      process.env.BACKUP_DIR || path.join(path.dirname(resolvedDbPath), 'backups')

    return { dbPath: resolvedDbPath, backupDir }
  }

  private formatTimestamp(date: Date) {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  }

  private async compressFile(sourcePath: string, destPath: string) {
    await pipeline(fs.createReadStream(sourcePath), zlib.createGzip({ level: 9 }), fs.createWriteStream(destPath))
    await fs.promises.unlink(sourcePath)
  }

  // Cronjob 2: Tự động xóa các file backup quá 30 ngày (chạy lúc 01:00 sáng mỗi ngày theo giờ Việt Nam)
  @Cron(CronExpression.EVERY_WEEK, {
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  async handleCleanupOldBackups() {
    const { backupDir } = this.getBackupConfig()
    if (!fs.existsSync(backupDir)) return

    try {
      const files = await fs.promises.readdir(backupDir)
      const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
      let deletedCount = 0

      for (const file of files) {
        if (!file.startsWith('db-backup-') || (!file.endsWith('.db.gz') && !file.endsWith('.db'))) {
          continue
        }
        const fullPath = path.join(backupDir, file)
        const stat = await fs.promises.stat(fullPath)
        if (stat.mtimeMs < cutoff) {
          await fs.promises.unlink(fullPath)
          deletedCount++
          this.logger.log(`Đã xóa bản backup quá ${RETENTION_DAYS} ngày: ${file}`)
        }
      }

      if (deletedCount > 0) {
        this.logger.log(`Hoàn tất dọn dẹp: đã xóa ${deletedCount} file backup cũ.`)
      }
    } catch (error) {
      this.logger.error(`Dọn dẹp backup cũ thất bại: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  // Chạy lúc 00:00 mỗi ngày theo giờ Việt Nam
  // (Khi test ở local có thể đổi tạm thành CronExpression.EVERY_10_SECONDS)
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, {
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  async handleBackupDatabase() {
    const { dbPath, backupDir } = this.getBackupConfig()
    const timestamp = this.formatTimestamp(new Date())
    const tempDbPath = path.join(backupDir, `db-backup-${timestamp}.db`)
    const gzipPath = `${tempDbPath}.gz`

    try {
      await fs.promises.mkdir(backupDir, { recursive: true })

      // Hot backup an toàn bằng SQLite VACUUM INTO (không khóa DB, fallback sang copyFile nếu cần)
      try {
        const escapedPath = tempDbPath.replace(/'/g, "''")
        await this.prisma.$executeRawUnsafe(`VACUUM INTO '${escapedPath}'`)
      } catch {
        if (!fs.existsSync(dbPath)) {
          throw new Error(`Không tìm thấy file database tại ${dbPath}`)
        }
        await fs.promises.copyFile(dbPath, tempDbPath)
      }

      await this.compressFile(tempDbPath, gzipPath)

      this.logger.log(`Backup database thành công -> ${gzipPath}`)
    } catch (error) {
      if (fs.existsSync(tempDbPath)) {
        await fs.promises.unlink(tempDbPath).catch(() => {})
      }
      this.logger.error(`Backup database thất bại: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
}
