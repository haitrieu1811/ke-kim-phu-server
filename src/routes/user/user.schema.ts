import z from 'zod'
import { RoleName } from 'src/generated/prisma/enums.js'
import { UserRoleSchema } from 'src/shared/schemas/shared-user.schema.js'

export const CreateUserBodySchema = z.object({
  username: z
    .string({ error: 'Tên tài khoản không được để trống' })
    .trim()
    .min(3, { error: 'Tên tài khoản phải có ít nhất 3 ký tự' })
    .max(50, { error: 'Tên tài khoản không được vượt quá 50 ký tự' }),
  password: z
    .string({ error: 'Mật khẩu không được để trống' })
    .min(6, { error: 'Mật khẩu phải có ít nhất 6 ký tự' })
    .max(100, { error: 'Mật khẩu không được vượt quá 100 ký tự' }),
  name: z
    .string({ error: 'Tên hiển thị không được để trống' })
    .trim()
    .min(1, { error: 'Tên hiển thị không được để trống' })
    .max(100, { error: 'Tên hiển thị không được vượt quá 100 ký tự' }),
  role: UserRoleSchema.default(RoleName.MANAGER),
})

export const UpdateUserBodySchema = z.object({
  name: z
    .string({ error: 'Tên hiển thị phải là chuỗi ký tự' })
    .trim()
    .min(1, { error: 'Tên hiển thị không được để trống' })
    .max(100, { error: 'Tên hiển thị không được vượt quá 100 ký tự' })
    .optional(),
  role: UserRoleSchema.optional(),
  password: z
    .string()
    .min(6, { error: 'Mật khẩu mới phải có ít nhất 6 ký tự' })
    .max(100, { error: 'Mật khẩu mới không được vượt quá 100 ký tự' })
    .optional()
    .or(z.literal('')),
})

export type CreateUserBodyType = z.infer<typeof CreateUserBodySchema>
export type UpdateUserBodyType = z.infer<typeof UpdateUserBodySchema>
