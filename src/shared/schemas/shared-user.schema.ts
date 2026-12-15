import z from 'zod'
import { RoleName } from 'src/generated/prisma/enums.js'

export const UserRoleSchema = z.enum(RoleName, {
  error: 'Vai trò phải là ADMIN hoặc MANAGER',
})

export const UserSchema = z.object({
  id: z
    .number({ error: 'ID phải là một số' })
    .int({ error: 'ID phải là số nguyên' })
    .positive({ error: 'ID phải là số nguyên dương' }),
  username: z
    .string({ error: 'Tên tài khoản phải là chuỗi ký tự' })
    .trim()
    .min(3, { error: 'Tên tài khoản phải có ít nhất 3 ký tự' })
    .max(50, { error: 'Tên tài khoản không được vượt quá 50 ký tự' }),
  password: z
    .string({ error: 'Mật khẩu phải là chuỗi ký tự' })
    .min(6, { error: 'Mật khẩu phải có ít nhất 6 ký tự' })
    .max(100, { error: 'Mật khẩu không được vượt quá 100 ký tự' }),
  name: z
    .string({ error: 'Tên người dùng phải là chuỗi ký tự' })
    .trim()
    .min(1, { error: 'Tên người dùng không được để trống' })
    .max(100, { error: 'Tên người dùng không được vượt quá 100 ký tự' }),
  avatar: z
    .string({ error: 'Đường dẫn ảnh đại diện phải là chuỗi ký tự' })
    .trim()
    .max(500, { error: 'Đường dẫn ảnh đại diện tối đa 500 ký tự' })
    .nullable()
    .optional(),
  role: UserRoleSchema,
  createdAt: z.date({ error: 'Ngày tạo không hợp lệ' }),
  updatedAt: z.date({ error: 'Ngày cập nhật không hợp lệ' }),
})

export type UserRoleType = z.infer<typeof UserRoleSchema>
export type UserType = z.infer<typeof UserSchema>
