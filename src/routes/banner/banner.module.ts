import { Module } from '@nestjs/common'

import { BannerController } from 'src/routes/banner/banner.controller.js'
import { BannerRepo } from 'src/routes/banner/banner.repo.js'
import { BannerService } from 'src/routes/banner/banner.service.js'

@Module({
  controllers: [BannerController],
  providers: [BannerService, BannerRepo],
})
export class BannerModule {}
