import z from 'zod'

export const ProductTranslationSchema = z.object({
  id: z.number().int().positive(),
  productId: z.number().int().positive(),
  languageId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  specifications: z.string().nullable(),
  features: z.string().nullable(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  authorId: z.number().int().positive(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const ProductTranslationInputSchema = z
  .object({
    languageId: z
      .string({ error: 'Mã ngôn ngữ phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Mã ngôn ngữ không được để trống' })
      .max(10, { error: 'Mã ngôn ngữ không được vượt quá 10 ký tự' }),
    name: z
      .string({ error: 'Tên sản phẩm phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Tên sản phẩm không được để trống' })
      .max(200, { error: 'Tên sản phẩm không được vượt quá 200 ký tự' }),
    description: z.string().nullable().optional(),
    specifications: z.string().nullable().optional(),
    features: z.string().nullable().optional(),
    seoTitle: z.string().max(200).nullable().optional(),
    seoDescription: z.string().max(500).nullable().optional(),
  })
  .strict()

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().nullable(),
  thumbnail: z.string().nullable(),
  images: z.string().nullable(),
  basePrice: z.number().int().nullable(),
  virtualPrice: z.number().int().nullable(),
  isActive: z.boolean(),
  showOnHome: z.boolean(),
  categoryId: z.number().int().nullable(),
  userId: z.number().int().nullable(),
  translations: z.array(ProductTranslationSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const GetProductsQuerySchema = z.object({
  languageId: z.string().trim().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  showOnHome: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().optional(),
})

export const ProductParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'ID sản phẩm phải là một số' })
    .int({ error: 'ID sản phẩm phải là số nguyên' })
    .positive({ error: 'ID sản phẩm phải là số nguyên dương' }),
})

export const CreateProductBodySchema = z
  .object({
    slug: z.string().trim().max(200).nullable().optional(),
    thumbnail: z.string().trim().nullable().optional(),
    images: z.string().nullable().optional(),
    basePrice: z
      .number({ error: 'Giá gốc phải là một số' })
      .int({ error: 'Giá gốc phải là số nguyên' })
      .min(0, { error: 'Giá gốc không được âm' })
      .nullable()
      .optional(),
    virtualPrice: z
      .number({ error: 'Giá tham khảo phải là một số' })
      .int({ error: 'Giá tham khảo phải là số nguyên' })
      .min(0, { error: 'Giá tham khảo không được âm' })
      .nullable()
      .optional(),
    isActive: z
      .boolean({ error: 'Trạng thái hiển thị phải là kiểu boolean' })
      .default(true),
    showOnHome: z
      .boolean({ error: 'Trạng thái hiển thị trang chủ phải là kiểu boolean' })
      .default(false),
    categoryId: z.number().int().positive().nullable().optional(),
    translations: z
      .array(ProductTranslationInputSchema, {
        error: 'Danh sách bản dịch không hợp lệ',
      })
      .min(1, { error: 'Cần ít nhất 1 bản dịch ngôn ngữ cho sản phẩm' }),
  })
  .strict()

export const UpdateProductBodySchema =
  CreateProductBodySchema.partial().strict()

export const GetProductsResSchema = z.object({
  data: z.array(ProductSchema),
  total: z.number().int(),
})

export const DeleteProductResSchema = z.object({
  message: z.string(),
})

export type ProductType = z.infer<typeof ProductSchema>
export type GetProductsQueryType = z.infer<typeof GetProductsQuerySchema>
export type ProductParamsType = z.infer<typeof ProductParamsSchema>
export type CreateProductBodyType = z.infer<typeof CreateProductBodySchema>
export type UpdateProductBodyType = z.infer<typeof UpdateProductBodySchema>
