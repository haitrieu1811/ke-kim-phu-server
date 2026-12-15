import z from 'zod'
import { DecorMode } from 'src/generated/prisma/enums.js'

const OptionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, { error: 'Đường dẫn tối đa 500 ký tự' })
  .refine((val) => !val || /^https?:\/\/.+/.test(val), {
    error: 'Đường dẫn phải bắt đầu bằng http:// hoặc https://',
  })

const OptionalPhoneSchema = z
  .string()
  .trim()
  .max(30, { error: 'Số điện thoại tối đa 30 ký tự' })
  .refine((val) => !val || /^\+?\d{9,15}$/.test(val), {
    error: 'Số điện thoại phải gồm từ 9 đến 15 chữ số',
  })

const OptionalEmailSchema = z
  .string()
  .trim()
  .max(150, { error: 'Email tối đa 150 ký tự' })
  .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    error: 'Email không đúng định dạng',
  })

export const UpdateDecorModeBodySchema = z.object({
  decorMode: z
    .enum(DecorMode, {
      error: 'Chế độ trang trí không hợp lệ',
    })
    .optional(),
  showDecorInDashboard: z.boolean().optional(),
  facebookUrl: OptionalHttpUrlSchema.optional(),
  tiktokUrl: OptionalHttpUrlSchema.optional(),
  youtubeUrl: OptionalHttpUrlSchema.optional(),
  hotlineNumber: OptionalPhoneSchema.optional(),
  hotlineText: z
    .string()
    .trim()
    .max(50, { error: 'Hotline hiển thị tối đa 50 ký tự' })
    .optional(),
  zaloNumber: OptionalPhoneSchema.optional(),
  address: z
    .string()
    .trim()
    .max(300, { error: 'Địa chỉ tối đa 300 ký tự' })
    .refine((val) => !val || val.length >= 5, {
      error: 'Địa chỉ phải có ít nhất 5 ký tự',
    })
    .optional(),
  email: OptionalEmailSchema.optional(),
})

export type UpdateDecorModeBodyType = z.infer<typeof UpdateDecorModeBodySchema>
