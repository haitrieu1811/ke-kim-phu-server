import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common'
import { AccessTokenGuard } from 'src/shared/guards/access-token.guard.js'
import { UpdateDecorModeBodyDTO } from './site-setting.dto.js'
import { SiteSettingService } from './site-setting.service.js'

@Controller('site-settings')
export class SiteSettingController {
  constructor(private readonly siteSettingService: SiteSettingService) {}

  @Get()
  getSettings() {
    return this.siteSettingService.getSettings()
  }

  @Put('decor-mode')
  @UseGuards(AccessTokenGuard)
  updateDecorMode(@Body() body: UpdateDecorModeBodyDTO) {
    return this.siteSettingService.updateDecorMode(body)
  }
}
