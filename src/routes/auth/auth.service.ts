import { Injectable, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common'

import { AuthRepo } from 'src/routes/auth/auth.repo.js'
import {
  ChangePasswordBodyType,
  LoginBodyType,
  LogoutBodyType,
  RefreshTokenBodyType,
  UpdateProfileBodyType,
} from 'src/routes/auth/auth.schema.js'
import { HashingService } from 'src/shared/services/hashing.service.js'
import { TokenService } from 'src/shared/services/token.service.js'

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepo,
    private readonly hashingService: HashingService,
    private readonly tokenService: TokenService,
  ) {}

  async login(body: LoginBodyType) {
    const user = await this.authRepo.findUserByUsername(body.username)
    if (!user) {
      throw new UnprocessableEntityException([
        {
          field: 'username',
          message: 'Tên tài khoản không tồn tại',
        },
      ])
    }

    const isPasswordValid = await this.hashingService.compare(body.password, user.password)
    if (!isPasswordValid) {
      throw new UnprocessableEntityException([
        {
          field: 'password',
          message: 'Mật khẩu không chính xác',
        },
      ])
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.signAccessToken({ userId: user.id }),
      this.tokenService.signRefreshToken({ userId: user.id }),
    ])

    const decodedRefreshToken = await this.tokenService.verifyRefreshToken(refreshToken)
    await this.authRepo.createRefreshToken({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(decodedRefreshToken.exp * 1000),
    })

    const { password: _password, ...userWithoutPassword } = user

    return {
      accessToken,
      refreshToken,
      user: userWithoutPassword,
    }
  }

  async refreshToken(body: RefreshTokenBodyType) {
    try {
      const [decoded, storedToken] = await Promise.all([
        this.tokenService.verifyRefreshToken(body.refreshToken),
        this.authRepo.findUniqueRefreshToken(body.refreshToken),
      ])

      if (!storedToken) {
        throw new UnauthorizedException('Refresh token đã bị thu hồi hoặc không tồn tại')
      }

      const user = await this.authRepo.findUserById(decoded.userId)
      if (!user) {
        throw new UnauthorizedException('Tài khoản không tồn tại')
      }

      const [accessToken, newRefreshToken] = await Promise.all([
        this.tokenService.signAccessToken({ userId: user.id }),
        this.tokenService.signRefreshToken({ userId: user.id }, decoded.exp),
      ])

      await Promise.all([
        this.authRepo.deleteRefreshToken(body.refreshToken),
        this.authRepo.createRefreshToken({
          token: newRefreshToken,
          userId: user.id,
          expiresAt: new Date(decoded.exp * 1000),
        }),
      ])

      return {
        accessToken,
        refreshToken: newRefreshToken,
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error
      }
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn')
    }
  }

  async logout(body: LogoutBodyType) {
    try {
      await this.tokenService.verifyRefreshToken(body.refreshToken)
      await this.authRepo.deleteRefreshToken(body.refreshToken)
      return {
        message: 'Đăng xuất thành công',
      }
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã đăng xuất')
    }
  }

  async getProfile(userId: number) {
    const user = await this.authRepo.findUserById(userId)
    if (!user) {
      throw new UnauthorizedException('Tài khoản không tồn tại')
    }
    const { password: _password, ...userWithoutPassword } = user
    return userWithoutPassword
  }

  async updateProfile(userId: number, body: UpdateProfileBodyType) {
    const existing = await this.authRepo.findUserById(userId)
    if (!existing) {
      throw new UnauthorizedException('Tài khoản không tồn tại')
    }

    const updated = await this.authRepo.updateUser(userId, {
      name: body.name,
      ...(body.avatar !== undefined ? { avatar: body.avatar } : {}),
    })
    const { password: _password, ...userWithoutPassword } = updated
    return userWithoutPassword
  }

  async changePassword(userId: number, body: ChangePasswordBodyType) {
    const user = await this.authRepo.findUserById(userId)
    if (!user) {
      throw new UnauthorizedException('Tài khoản không tồn tại')
    }

    const isCurrentPasswordValid = await this.hashingService.compare(body.currentPassword, user.password)
    if (!isCurrentPasswordValid) {
      throw new UnprocessableEntityException([
        {
          field: 'currentPassword',
          message: 'Mật khẩu hiện tại không chính xác',
        },
      ])
    }

    const hashedPassword = await this.hashingService.hash(body.newPassword)
    await this.authRepo.updateUser(userId, { password: hashedPassword })

    return {
      message: 'Đổi mật khẩu thành công',
    }
  }
}
