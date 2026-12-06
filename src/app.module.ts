import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AppController } from 'src/app.controller.js'
import { AppService } from 'src/app.service.js'

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
