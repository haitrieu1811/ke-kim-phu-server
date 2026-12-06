import { BadRequestException, Module } from '@nestjs/common'
import { MulterModule } from '@nestjs/platform-express'
import crypto from 'crypto'
import fs from 'fs'
import { diskStorage } from 'multer'
import path from 'path'

import {
  ALLOWED_IMAGE_MIME_REGEX,
  MAX_IMAGE_SIZE,
  UPLOAD_DIR,
} from 'src/routes/media/media.constant.js'
import { MediaController } from 'src/routes/media/media.controller.js'

const storage = diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    }
    cb(null, UPLOAD_DIR)
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, `${crypto.randomUUID()}${ext}`)
  },
})

@Module({
  imports: [
    MulterModule.register({
      storage,
      limits: {
        fileSize: MAX_IMAGE_SIZE,
      },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_IMAGE_MIME_REGEX.test(file.mimetype)) {
          return cb(
            new BadRequestException(
              'Định dạng ảnh không hợp lệ (chỉ hỗ trợ JPG, PNG, WebP, GIF, SVG)',
            ),
            false,
          )
        }
        cb(null, true)
      },
    }),
  ],
  controllers: [MediaController],
})
export class MediaModule {}
