import { createZodDto } from 'nestjs-zod'

import {
  UploadedFileSchema,
  UploadImagesResSchema,
} from 'src/routes/media/media.schema.js'

export class UploadImageResDto extends createZodDto(UploadedFileSchema) {}
export class UploadImagesResDto extends createZodDto(UploadImagesResSchema) {}
