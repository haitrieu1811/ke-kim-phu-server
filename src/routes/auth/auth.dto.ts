import { createZodDto } from 'nestjs-zod'

import {
  ChangePasswordBodySchema,
  ChangePasswordResSchema,
  LoginBodySchema,
  LoginResSchema,
  LogoutBodySchema,
  LogoutResSchema,
  RefreshTokenBodySchema,
  RefreshTokenResSchema,
  UpdateProfileBodySchema,
  UserProfileSchema,
} from 'src/routes/auth/auth.schema.js'

export class LoginBodyDto extends createZodDto(LoginBodySchema) {}
export class LoginResDto extends createZodDto(LoginResSchema) {}
export class RefreshTokenBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class RefreshTokenResDto extends createZodDto(RefreshTokenResSchema) {}
export class LogoutBodyDto extends createZodDto(LogoutBodySchema) {}
export class LogoutResDto extends createZodDto(LogoutResSchema) {}
export class UserProfileResDto extends createZodDto(UserProfileSchema) {}
export class UpdateProfileBodyDto extends createZodDto(UpdateProfileBodySchema) {}
export class ChangePasswordBodyDto extends createZodDto(ChangePasswordBodySchema) {}
export class ChangePasswordResDto extends createZodDto(ChangePasswordResSchema) {}
