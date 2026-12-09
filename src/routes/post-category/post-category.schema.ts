import z from 'zod'

export const PostCategoryTranslationSchema = z.object({
  id: z.number().int().positive(),
  postCategoryId: z.number().int().positive(),
  languageId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const PostCategoryTranslationInputSchema = z
  .object({
    languageId: z
      .string({ error: 'Mã ngôn ngữ phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Mã ngôn ngữ không được để trống' })
      .max(10, { error: 'Mã ngôn ngữ không được vượt quá 10 ký tự' }),
    name: z
      .string({ error: 'Tên danh mục phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Tên danh mục không được để trống' })
      .max(150, { error: 'Tên danh mục không được vượt quá 150 ký tự' }),
    description: z
      .string({ error: 'Mô tả phải là chuỗi ký tự' })
      .trim()
      .max(500, { error: 'Mô tả không được vượt quá 500 ký tự' })
      .nullable()
      .optional(),
  })
  .strict()

export const PostCategorySchema = z.object({
  id: z.number().int().positive(),
  slug: z.string(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  translations: z.array(PostCategoryTranslationSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const GetPostCategoriesQuerySchema = z.object({
  languageId: z.string().trim().optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().optional(),
})

export const PostCategoryParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'ID danh mục bài viết phải là một số' })
    .int({ error: 'ID danh mục bài viết phải là số nguyên' })
    .positive({ error: 'ID danh mục bài viết phải là số nguyên dương' }),
})

export const CreatePostCategoryBodySchema = z
  .object({
    slug: z
      .string({ error: 'Slug phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Slug không được để trống' })
      .max(150, { error: 'Slug không được vượt quá 150 ký tự' }),
    sortOrder: z
      .number({ error: 'Thứ tự phải là một số' })
      .int({ error: 'Thứ tự phải là số nguyên' })
      .min(0, { error: 'Thứ tự phải lớn hơn hoặc bằng 0' })
      .default(0),
    isActive: z
      .boolean({ error: 'Trạng thái hiển thị phải là kiểu boolean' })
      .default(true),
    translations: z
      .array(PostCategoryTranslationInputSchema, {
        error: 'Danh sách bản dịch không hợp lệ',
      })
      .min(1, { error: 'Cần ít nhất 1 bản dịch ngôn ngữ cho danh mục' }),
  })
  .strict()

export const UpdatePostCategoryBodySchema =
  CreatePostCategoryBodySchema.partial().strict()

export const GetPostCategoriesResSchema = z.object({
  data: z.array(PostCategorySchema),
  total: z.number().int(),
})

export const DeletePostCategoryResSchema = z.object({
  message: z.string(),
})

export type PostCategoryType = z.infer<typeof PostCategorySchema>
export type GetPostCategoriesQueryType = z.infer<
  typeof GetPostCategoriesQuerySchema
>
export type PostCategoryParamsType = z.infer<typeof PostCategoryParamsSchema>
export type CreatePostCategoryBodyType = z.infer<
  typeof CreatePostCategoryBodySchema
>
export type UpdatePostCategoryBodyType = z.infer<
  typeof UpdatePostCategoryBodySchema
>
