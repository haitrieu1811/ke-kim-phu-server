import { createZodDto } from 'nestjs-zod'
import {
  CreateUserBodySchema,
  UpdateUserBodySchema,
} from './user.schema.js'

export class CreateUserBodyDTO extends createZodDto(CreateUserBodySchema) {}
export class UpdateUserBodyDTO extends createZodDto(UpdateUserBodySchema) {}
