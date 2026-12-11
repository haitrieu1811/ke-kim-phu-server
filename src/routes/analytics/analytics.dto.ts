import { createZodDto } from 'nestjs-zod'
import { TrackPageViewBodySchema } from './analytics.schema.js'

export class TrackPageViewBodyDTO extends createZodDto(TrackPageViewBodySchema) {}
