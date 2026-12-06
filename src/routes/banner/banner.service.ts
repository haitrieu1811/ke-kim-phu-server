import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'

import { BannerRepo } from 'src/routes/banner/banner.repo.js'
import {
  CreateBannerBodyType,
  GetBannersQueryType,
  UpdateBannerBodyType,
} from 'src/routes/banner/banner.schema.js'

@Injectable()
export class BannerService {
  constructor(private readonly bannerRepo: BannerRepo) {}

  async list(query: GetBannersQueryType) {
    const data = await this.bannerRepo.findAll(query)
    return {
      data,
      total: data.length,
    }
  }

  async findById(id: number) {
    const banner = await this.bannerRepo.findById(id)
    if (!banner) {
      throw new NotFoundException('Không tìm thấy banner')
    }
    return banner
  }

  async create(body: CreateBannerBodyType) {
    if (body.type === 'PAGE' && body.pageKey) {
      const existing = await this.bannerRepo.findByPageKey(body.pageKey)
      if (existing) {
        throw new ConflictException(
          `Banner cho trang "${body.pageKey}" đã tồn tại`,
        )
      }
    }
    return this.bannerRepo.create(body)
  }

  async update(id: number, body: UpdateBannerBodyType) {
    const existing = await this.bannerRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy banner')
    }

    const nextType = body.type ?? existing.type
    const nextPageKey = body.pageKey !== undefined ? body.pageKey : existing.pageKey
    if (nextType === 'PAGE' && nextPageKey) {
      const duplicate = await this.bannerRepo.findByPageKey(nextPageKey)
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(
          `Banner cho trang "${nextPageKey}" đã tồn tại`,
        )
      }
    }

    return this.bannerRepo.update(id, body)
  }

  async delete(id: number) {
    const existing = await this.bannerRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy banner')
    }
    await this.bannerRepo.delete(id)
    return {
      message: 'Xóa banner thành công',
    }
  }
}
