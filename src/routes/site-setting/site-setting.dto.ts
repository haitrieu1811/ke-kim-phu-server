import { createZodDto } from 'nestjs-zod'
import { UpdateDecorModeBodySchema } from './site-setting.schema.js'

export class UpdateDecorModeBodyDTO extends createZodDto(
  UpdateDecorModeBodySchema,
) {}
