import { Module, UnprocessableEntityException } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_PIPE } from '@nestjs/core'
import { createZodValidationPipe } from 'nestjs-zod'
import { ZodError } from 'zod'

import { AppController } from 'src/app.controller.js'
import { AppService } from 'src/app.service.js'
import { AuthModule } from 'src/routes/auth/auth.module.js'
import { SharedModule } from 'src/shared/shared.module.js'
import CustomZodValidationPipe from 'src/shared/pipes/custom-zod-validation.pipe.js'

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), SharedModule, AuthModule],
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
