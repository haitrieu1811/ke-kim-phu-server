import z from 'zod'

export const UploadedFileSchema = z.object({
  filename: z.string(),
  url: z.string(),
})

export const UploadImagesResSchema = z.object({
  data: z.array(UploadedFileSchema),
})

export type UploadedFileType = z.infer<typeof UploadedFileSchema>
export type UploadImagesResType = z.infer<typeof UploadImagesResSchema>
