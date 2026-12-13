import z from 'zod'

export const BannerTypeEnum = z.enum(['HERO', 'PAGE'], {
  error: 'Loại banner phải là HERO hoặc PAGE',
})

export const BannerSchema = z.object({
  id: z.number().int().positive(),
  type: BannerTypeEnum,
  pageKey: z.string().nullable(),
  title: z.string().nullable(),
  imageUrl: z.string(),
  darkImageUrl: z.string().nullable(),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const GetBannersQuerySchema = z.object({
  type: BannerTypeEnum.optional(),
  pageKey: z.string().trim().optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
})

export const BannerParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'ID banner phải là một số' })
    .int({ error: 'ID banner phải là số nguyên' })
    .positive({ error: 'ID banner phải là số nguyên dương' }),
})

export const CreateBannerBodySchema = z
  .object({
    type: BannerTypeEnum.default('PAGE'),
    pageKey: z
      .string({ error: 'Mã trang phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Mã trang không được để trống' })
      .max(100, { error: 'Mã trang không được vượt quá 100 ký tự' })
      .nullable()
      .optional(),
    title: z
      .string({ error: 'Mô tả ảnh phải là chuỗi ký tự' })
      .trim()
      .max(255, { error: 'Mô tả ảnh không được vượt quá 255 ký tự' })
      .nullable()
      .optional(),
    imageUrl: z
      .string({ error: 'Đường dẫn ảnh phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Đường dẫn ảnh không được để trống' }),
    darkImageUrl: z
      .string({ error: 'Đường dẫn ảnh dark mode phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Đường dẫn ảnh dark mode không được để trống' })
      .nullable()
      .optional(),
    isActive: z
      .boolean({ error: 'Trạng thái hiển thị phải là kiểu boolean' })
      .default(true),
    sortOrder: z
      .number({ error: 'Thứ tự hiển thị phải là một số' })
      .int({ error: 'Thứ tự hiển thị phải là số nguyên' })
      .min(0, { error: 'Thứ tự hiển thị phải lớn hơn hoặc bằng 0' })
      .default(0),
  })
  .strict()

export const UpdateBannerBodySchema = CreateBannerBodySchema.partial().strict()

export const GetBannersResSchema = z.object({
  data: z.array(BannerSchema),
  total: z.number().int(),
})

export const DeleteBannerResSchema = z.object({
  message: z.string(),
})

export type BannerType = z.infer<typeof BannerSchema>
export type GetBannersQueryType = z.infer<typeof GetBannersQuerySchema>
export type BannerParamsType = z.infer<typeof BannerParamsSchema>
export type CreateBannerBodyType = z.infer<typeof CreateBannerBodySchema>
export type UpdateBannerBodyType = z.infer<typeof UpdateBannerBodySchema>
