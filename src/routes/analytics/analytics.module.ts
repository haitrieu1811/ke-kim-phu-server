import { Module } from '@nestjs/common'
import { AnalyticsController } from './analytics.controller.js'
import { AnalyticsGateway } from './analytics.gateway.js'
import { AnalyticsService } from './analytics.service.js'

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService, AnalyticsGateway],
})
export class AnalyticsModule {}
