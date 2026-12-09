import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import type { Request } from 'express'

import { TokenService } from 'src/shared/services/token.service.js'
import { DecodedAccessTokenPayloadType } from 'src/shared/types/auth.type.js'

export type AuthenticatedRequest = Request & {
  user: DecodedAccessTokenPayloadType
}

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const authHeader = request.headers.authorization
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

    if (!token) {
      throw new UnauthorizedException('Vui lòng đăng nhập để tiếp tục')
    }

    try {
      const decoded = await this.tokenService.verifyAccessToken(token)
      request.user = decoded
      return true
    } catch {
      throw new UnauthorizedException('Access token không hợp lệ hoặc đã hết hạn')
    }
  }
}
