import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

import ENV_CONFIG from 'src/shared/config.js'

import {
  SignAccessTokenPayloadType,
  SignRefreshTokenPayloadType,
  DecodedAccessTokenPayloadType,
  DecodedRefreshTokenPayloadType,
} from 'src/shared/types/auth.type.js'

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  signAccessToken(payload: SignAccessTokenPayloadType) {
    return this.jwtService.signAsync(payload, {
      algorithm: 'HS256',
      secret: ENV_CONFIG.ACCESS_TOKEN_SECRET,
      expiresIn: ENV_CONFIG.ACCESS_TOKEN_EXPIRES_IN as any,
    })
  }

  signRefreshToken(payload: SignRefreshTokenPayloadType, exp?: number) {
    if (exp) {
      return this.jwtService.signAsync(
        {
          ...payload,
          exp,
        },
        {
          algorithm: 'HS256',
          secret: ENV_CONFIG.REFRESH_TOKEN_SECRET,
        },
      )
    }
    return this.jwtService.signAsync(payload, {
      algorithm: 'HS256',
      secret: ENV_CONFIG.REFRESH_TOKEN_SECRET,
      expiresIn: ENV_CONFIG.REFRESH_TOKEN_EXPIRES_IN as any,
    })
  }

  verifyAccessToken(token: string): Promise<DecodedAccessTokenPayloadType> {
    return this.jwtService.verifyAsync(token, {
      secret: ENV_CONFIG.ACCESS_TOKEN_SECRET,
    })
  }

  verifyRefreshToken(token: string): Promise<DecodedRefreshTokenPayloadType> {
    return this.jwtService.verifyAsync(token, {
      secret: ENV_CONFIG.REFRESH_TOKEN_SECRET,
    })
  }
}
