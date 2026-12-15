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
    return this.prisma.siteSetting.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        decorMode: body.decorMode ?? DecorMode.NONE,
        showDecorInDashboard: body.showDecorInDashboard ?? false,
      },
      update: {
        ...(body.decorMode !== undefined ? { decorMode: body.decorMode } : {}),
        ...(body.showDecorInDashboard !== undefined
          ? { showDecorInDashboard: body.showDecorInDashboard }
          : {}),
      },
    })
  }
}
