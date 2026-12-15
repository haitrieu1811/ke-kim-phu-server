import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { AccessTokenGuard } from 'src/shared/guards/access-token.guard.js'
import { TrackPageViewBodyDTO } from './analytics.dto.js'
import { AnalyticsService } from './analytics.service.js'

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('track')
  track(@Body() body: TrackPageViewBodyDTO, @Req() req: Request) {
    return this.analyticsService.track(body, req)
  }

  @Post('heartbeat')
  heartbeat(@Body() body: { visitorId?: string }) {
    return this.analyticsService.heartbeat(body?.visitorId || '')
  }

  @Get('summary')
  @UseGuards(AccessTokenGuard)
  getSummary(
    @Query('days') days?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('path') path?: string,
    @Query('search') search?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedDays = days ? Number(days) : undefined
    const parsedLimit = limit ? Number(limit) : undefined
    return this.analyticsService.getSummary({
      days: Number.isFinite(parsedDays) ? parsedDays : undefined,
      from: from?.trim() || undefined,
      to: to?.trim() || undefined,
      path: path?.trim() || undefined,
      search,
      limit:
        Number.isFinite(parsedLimit) && parsedLimit! > 0
          ? Math.min(parsedLimit!, 200)
          : 20,
    })
  }
}
