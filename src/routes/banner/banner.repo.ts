import { Injectable } from '@nestjs/common'

import {
  CreateBannerBodyType,
  GetBannersQueryType,
  UpdateBannerBodyType,
} from 'src/routes/banner/banner.schema.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class BannerRepo {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetBannersQueryType) {
    return this.prisma.banner.findMany({
      where: {
        ...(query.type ? { type: query.type } : {}),
        ...(query.pageKey ? { pageKey: query.pageKey } : {}),
        ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    })
  }

  findById(id: number) {
    return this.prisma.banner.findUnique({
      where: { id },
    })
  }

  findByPageKey(pageKey: string) {
    return this.prisma.banner.findFirst({
      where: {
        type: 'PAGE',
        pageKey,
      },
    })
  }

  create(data: CreateBannerBodyType) {
    return this.prisma.banner.create({
      data,
    })
  }

  update(id: number, data: UpdateBannerBodyType) {
    return this.prisma.banner.update({
      where: { id },
      data,
    })
  }

  delete(id: number) {
    return this.prisma.banner.delete({
      where: { id },
    })
  }
}
