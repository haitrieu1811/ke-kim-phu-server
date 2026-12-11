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

  @Get('summary')
  @UseGuards(AccessTokenGuard)
  getSummary(
    @Query('days') days?: string,
    @Query('search') search?: string,
  ) {
    const parsedDays = days ? Number(days) : undefined
    return this.analyticsService.getSummary({
      days: Number.isFinite(parsedDays) ? parsedDays : undefined,
      search,
    })
  }
}
