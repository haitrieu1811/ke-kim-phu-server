import z from 'zod'
import { DecorMode } from 'src/generated/prisma/enums.js'

export const UpdateDecorModeBodySchema = z.object({
  decorMode: z
    .enum(DecorMode, {
      error: 'Chế độ trang trí không hợp lệ',
    })
    .optional(),
  showDecorInDashboard: z.boolean().optional(),
})

export type UpdateDecorModeBodyType = z.infer<typeof UpdateDecorModeBodySchema>
