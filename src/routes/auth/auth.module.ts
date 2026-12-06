import { Module } from '@nestjs/common'

import { AuthController } from 'src/routes/auth/auth.controller.js'
import { AuthRepo } from 'src/routes/auth/auth.repo.js'
import { AuthService } from 'src/routes/auth/auth.service.js'

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthRepo],
})
export class AuthModule {}
