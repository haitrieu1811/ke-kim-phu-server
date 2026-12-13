import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express'
import type { Request, Response } from 'express'
import fs from 'fs'
import { ZodSerializerDto } from 'nestjs-zod'
import path from 'path'

import {
  MAX_IMAGE_COUNT,
  UPLOAD_DIR,
} from 'src/routes/media/media.constant.js'
import {
  UploadImageResDto,
  UploadImagesResDto,
} from 'src/routes/media/media.dto.js'

const PRODUCTION_API_URL = 'https://api.giakekimphu.com'

@Controller('media')
export class MediaController {
  private buildImageUrl(req: Request, filename: string) {
    const baseUrl =
      process.env.NODE_ENV === 'production'
        ? PRODUCTION_API_URL
        : `${req.protocol}://${req.get('host')}`
    return `${baseUrl}/media/static/${filename}`
  }

  @Post('images/upload')
  @UseInterceptors(FileInterceptor('file'))
  @ZodSerializerDto(UploadImageResDto)
  uploadImage(@Req() req: Request, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn một file ảnh để tải lên')
    }
    return {
      filename: file.filename,
      url: this.buildImageUrl(req, file.filename),
    }
  }

  @Post('images/upload-multiple')
  @UseInterceptors(FilesInterceptor('files', MAX_IMAGE_COUNT))
  @ZodSerializerDto(UploadImagesResDto)
  uploadImages(
    @Req() req: Request,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Vui lòng chọn ít nhất một file ảnh để tải lên')
    }
    return {
      data: files.map((file) => ({
        filename: file.filename,
        url: this.buildImageUrl(req, file.filename),
      })),
    }
  }

  @Get('static/:filename')
  serveImage(@Param('filename') filename: string, @Res() res: Response) {
    const safeFilename = path.basename(filename)
    const filePath = path.resolve(UPLOAD_DIR, safeFilename)

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('Không tìm thấy file ảnh')
    }

    return res.sendFile(filePath)
  }
}
