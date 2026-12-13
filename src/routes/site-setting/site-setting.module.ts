import { Module } from '@nestjs/common'
import { SiteSettingController } from './site-setting.controller.js'
import { SiteSettingService } from './site-setting.service.js'

@Module({
  controllers: [SiteSettingController],
  providers: [SiteSettingService],
})
export class SiteSettingModule {}
