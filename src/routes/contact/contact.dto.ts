import { createZodDto } from 'nestjs-zod'
import {
  CreateContactBodySchema,
  UpdateContactReadBodySchema,
} from './contact.schema.js'

export class CreateContactBodyDTO extends createZodDto(CreateContactBodySchema) {}
export class UpdateContactReadBodyDTO extends createZodDto(
  UpdateContactReadBodySchema,
) {}
