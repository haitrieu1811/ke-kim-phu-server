import { Injectable } from '@nestjs/common'
import { DecorMode } from 'src/generated/prisma/enums.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'
import type { UpdateDecorModeBodyType } from './site-setting.schema.js'

@Injectable()
export class SiteSettingService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    const existing = await this.prisma.siteSetting.findUnique({
      where: { id: 1 },
    })
    if (existing) return existing

    return this.prisma.siteSetting.create({
      data: { id: 1, decorMode: DecorMode.NONE },
    })
  }

  async updateDecorMode(body: UpdateDecorModeBodyType) {
    const updateData = {
      ...(body.decorMode !== undefined ? { decorMode: body.decorMode } : {}),
      ...(body.showDecorInDashboard !== undefined
        ? { showDecorInDashboard: body.showDecorInDashboard }
        : {}),
      ...(body.facebookUrl !== undefined ? { facebookUrl: body.facebookUrl } : {}),
      ...(body.tiktokUrl !== undefined ? { tiktokUrl: body.tiktokUrl } : {}),
      ...(body.youtubeUrl !== undefined ? { youtubeUrl: body.youtubeUrl } : {}),
      ...(body.hotlineNumber !== undefined ? { hotlineNumber: body.hotlineNumber } : {}),
      ...(body.hotlineText !== undefined ? { hotlineText: body.hotlineText } : {}),
      ...(body.zaloNumber !== undefined ? { zaloNumber: body.zaloNumber } : {}),
      ...(body.address !== undefined ? { address: body.address } : {}),
      ...(body.email !== undefined ? { email: body.email } : {}),
    }

    return this.prisma.siteSetting.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        decorMode: body.decorMode ?? DecorMode.NONE,
        showDecorInDashboard: body.showDecorInDashboard ?? false,
        ...updateData,
      },
      update: updateData,
    })
  }
}
