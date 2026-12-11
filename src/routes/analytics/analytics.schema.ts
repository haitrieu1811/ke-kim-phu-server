import z from 'zod'

export const TrackPageViewBodySchema = z.object({
  visitorId: z
    .string({ error: 'Visitor ID không hợp lệ' })
    .trim()
    .min(4)
    .max(100),
  path: z.string({ error: 'Đường dẫn trang không hợp lệ' }).trim().min(1).max(500),
  title: z.string().trim().max(300).optional().or(z.literal('')),
  referrer: z.string().trim().max(500).optional().or(z.literal('')),
})

export type TrackPageViewBodyType = z.infer<typeof TrackPageViewBodySchema>
