import { Global, Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'

import { HashingService } from 'src/shared/services/hashing.service.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'
import { TokenService } from 'src/shared/services/token.service.js'

const sharedServices = [HashingService, TokenService, PrismaService]

@Global()
@Module({
  providers: [...sharedServices],
  exports: sharedServices,
  imports: [JwtModule],
})
export class SharedModule {}
