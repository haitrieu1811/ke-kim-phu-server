import { createZodDto } from 'nestjs-zod'

import {
  LoginBodySchema,
  LoginResSchema,
  LogoutBodySchema,
  LogoutResSchema,
  RefreshTokenBodySchema,
  RefreshTokenResSchema,
} from 'src/routes/auth/auth.schema.js'

export class LoginBodyDto extends createZodDto(LoginBodySchema) {}
export class LoginResDto extends createZodDto(LoginResSchema) {}
export class RefreshTokenBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class RefreshTokenResDto extends createZodDto(RefreshTokenResSchema) {}
export class LogoutBodyDto extends createZodDto(LogoutBodySchema) {}
export class LogoutResDto extends createZodDto(LogoutResSchema) {}
