import z from 'zod'

const VN_PHONE_REGEX = /^(0|\+84)[35789]\d{8}$/

export const CreateContactBodySchema = z.object({
  fullName: z
    .string({ message: 'Họ và tên không được để trống' })
    .trim()
    .min(1, { message: 'Họ và tên không được để trống' })
    .max(120, { message: 'Họ và tên không được vượt quá 120 ký tự' }),
  phone: z
    .string({ message: 'Số điện thoại không được để trống' })
    .trim()
    .transform((v) => v.replace(/[\s.-]/g, ''))
    .refine((v) => VN_PHONE_REGEX.test(v), {
      message: 'Số điện thoại không hợp lệ (VD: 0912345678 hoặc +84912345678)',
    }),
  email: z
    .string()
    .trim()
    .email({ message: 'Email không hợp lệ' })
    .optional()
    .or(z.literal('')),
  interestedProducts: z
    .array(z.string().trim().min(1))
    .min(1, { message: 'Vui lòng chọn ít nhất 1 sản phẩm quan tâm' }),
  note: z.string().trim().max(1000).optional().or(z.literal('')),
  imageUrl: z.string().trim().max(500).optional().or(z.literal('')),
})

export const UpdateContactReadBodySchema = z.object({
  isRead: z.boolean({ message: 'Trạng thái đã đọc không hợp lệ' }),
})

export type CreateContactBodyType = z.infer<typeof CreateContactBodySchema>
export type UpdateContactReadBodyType = z.infer<typeof UpdateContactReadBodySchema>
