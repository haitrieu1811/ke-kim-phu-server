import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_PIPE } from '@nestjs/core'

import { AppController } from 'src/app.controller.js'
import { AppService } from 'src/app.service.js'
import { AuthModule } from 'src/routes/auth/auth.module.js'
import { BannerModule } from 'src/routes/banner/banner.module.js'
import { MediaModule } from 'src/routes/media/media.module.js'
import CustomZodValidationPipe from 'src/shared/pipes/custom-zod-validation.pipe.js'
import { SharedModule } from 'src/shared/shared.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SharedModule,
    AuthModule,
    MediaModule,
    BannerModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: CustomZodValidationPipe,
    },
  ],
})
export class AppModule {}
