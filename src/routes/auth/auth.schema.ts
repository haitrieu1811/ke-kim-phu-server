import z from 'zod'

import { UserSchema } from 'src/shared/schemas/shared-user.schema.js'

export const LoginBodySchema = UserSchema.pick({
  username: true,
  password: true,
}).strict()

export const UserProfileSchema = UserSchema.omit({
  password: true,
})

export const LoginResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: UserProfileSchema,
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

export const UpdateProfileBodySchema = UserSchema.pick({
  name: true,
  avatar: true,
}).strict()

export const ChangePasswordBodySchema = z
  .object({
    currentPassword: z
      .string({ error: 'Mật khẩu hiện tại phải là chuỗi ký tự' })
      .min(1, { error: 'Vui lòng nhập mật khẩu hiện tại' }),
    newPassword: z
      .string({ error: 'Mật khẩu mới phải là chuỗi ký tự' })
      .min(6, { error: 'Mật khẩu mới phải có ít nhất 6 ký tự' })
      .max(100, { error: 'Mật khẩu mới không được vượt quá 100 ký tự' }),
    confirmPassword: z
      .string({ error: 'Mật khẩu xác nhận phải là chuỗi ký tự' })
      .min(1, { error: 'Vui lòng xác nhận mật khẩu mới' }),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Mật khẩu xác nhận không khớp',
  })

export const ChangePasswordResSchema = z.object({
  message: z.string(),
})

export type LoginBodyType = z.infer<typeof LoginBodySchema>
export type LoginResType = z.infer<typeof LoginResSchema>
export type RefreshTokenBodyType = z.infer<typeof RefreshTokenBodySchema>
export type RefreshTokenResType = z.infer<typeof RefreshTokenResSchema>
export type LogoutBodyType = z.infer<typeof LogoutBodySchema>
export type LogoutResType = z.infer<typeof LogoutResSchema>
export type UserProfileType = z.infer<typeof UserProfileSchema>
export type UpdateProfileBodyType = z.infer<typeof UpdateProfileBodySchema>
export type ChangePasswordBodyType = z.infer<typeof ChangePasswordBodySchema>
export type ChangePasswordResType = z.infer<typeof ChangePasswordResSchema>
