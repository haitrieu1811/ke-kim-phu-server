import z from 'zod'

import { UserSchema } from 'src/shared/schemas/shared-user.schema.js'

export const LoginBodySchema = UserSchema.pick({
  username: true,
  password: true,
}).strict()

export const LoginResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: UserSchema.omit({
    password: true,
  }),
})

export const RefreshTokenBodySchema = z
  .object({
    refreshToken: z
      .string({ error: 'Refresh token phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Refresh token không được để trống' }),
  })
  .strict()

export const RefreshTokenResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})

export const LogoutBodySchema = RefreshTokenBodySchema

export const LogoutResSchema = z.object({
  message: z.string(),
})

export type LoginBodyType = z.infer<typeof LoginBodySchema>
export type LoginResType = z.infer<typeof LoginResSchema>
export type RefreshTokenBodyType = z.infer<typeof RefreshTokenBodySchema>
export type RefreshTokenResType = z.infer<typeof RefreshTokenResSchema>
export type LogoutBodyType = z.infer<typeof LogoutBodySchema>
export type LogoutResType = z.infer<typeof LogoutResSchema>
