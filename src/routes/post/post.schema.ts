import z from 'zod'

export const PostTranslationSchema = z.object({
  id: z.number().int().positive(),
  postId: z.number().int().positive(),
  languageId: z.string(),
  title: z.string(),
  content: z.string(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const PostTranslationInputSchema = z
  .object({
    languageId: z
      .string({ error: 'Mã ngôn ngữ phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Mã ngôn ngữ không được để trống' })
      .max(10, { error: 'Mã ngôn ngữ không được vượt quá 10 ký tự' }),
    title: z
      .string({ error: 'Tiêu đề bài viết phải là chuỗi ký tự' })
      .trim()
      .min(1, { error: 'Tiêu đề bài viết không được để trống' })
      .max(255, { error: 'Tiêu đề bài viết không được vượt quá 255 ký tự' }),
    content: z
      .string({ error: 'Nội dung bài viết phải là chuỗi ký tự' })
      .min(1, { error: 'Nội dung bài viết không được để trống' }),
    seoTitle: z.string().max(200).nullable().optional(),
    seoDescription: z.string().max(500).nullable().optional(),
  })
  .strict()

export const PostSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().nullable(),
  thumbnail: z.string().nullable(),
  isPublished: z.boolean(),
  showOnHome: z.boolean(),
  categoryId: z.number().int().nullable(),
  authorId: z.number().int().positive(),
  translations: z.array(PostTranslationSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const GetPostsQuerySchema = z.object({
  languageId: z.string().trim().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  isPublished: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  showOnHome: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().optional(),
})

export const PostParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'ID bài viết phải là một số' })
    .int({ error: 'ID bài viết phải là số nguyên' })
    .positive({ error: 'ID bài viết phải là số nguyên dương' }),
})

export const CreatePostBodySchema = z
  .object({
    slug: z.string().trim().max(200).nullable().optional(),
    thumbnail: z.string().trim().nullable().optional(),
    isPublished: z
      .boolean({ error: 'Trạng thái xuất bản phải là kiểu boolean' })
      .default(false),
    showOnHome: z
      .boolean({ error: 'Trạng thái hiển thị trang chủ phải là kiểu boolean' })
      .default(false),
    categoryId: z.number().int().positive().nullable().optional(),
    translations: z
      .array(PostTranslationInputSchema, {
        error: 'Danh sách bản dịch không hợp lệ',
      })
      .min(1, { error: 'Cần ít nhất 1 bản dịch ngôn ngữ cho bài viết' }),
  })
  .strict()

export const UpdatePostBodySchema = CreatePostBodySchema.partial().strict()

export const GetPostsResSchema = z.object({
  data: z.array(PostSchema),
  total: z.number().int(),
})

export const DeletePostResSchema = z.object({
  message: z.string(),
})

export type PostType = z.infer<typeof PostSchema>
export type GetPostsQueryType = z.infer<typeof GetPostsQuerySchema>
export type PostParamsType = z.infer<typeof PostParamsSchema>
export type CreatePostBodyType = z.infer<typeof CreatePostBodySchema>
export type UpdatePostBodyType = z.infer<typeof UpdatePostBodySchema>
