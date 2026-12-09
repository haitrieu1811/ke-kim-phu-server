import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  ChangePasswordBodyDto,
  ChangePasswordResDto,
  LoginBodyDto,
  LoginResDto,
  LogoutBodyDto,
  LogoutResDto,
  RefreshTokenBodyDto,
  RefreshTokenResDto,
  UpdateProfileBodyDto,
  UserProfileResDto,
} from 'src/routes/auth/auth.dto.js'
import { AuthService } from 'src/routes/auth/auth.service.js'
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from 'src/shared/guards/access-token.guard.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(LoginResDto)
  login(@Body() body: LoginBodyDto) {
    return this.authService.login(body)
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(RefreshTokenResDto)
  refreshToken(@Body() body: RefreshTokenBodyDto) {
    return this.authService.refreshToken(body)
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(LogoutResDto)
  logout(@Body() body: LogoutBodyDto) {
    return this.authService.logout(body)
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(UserProfileResDto)
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.authService.getProfile(req.user.userId)
  }

  @Put('me')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(UserProfileResDto)
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() body: UpdateProfileBodyDto,
  ) {
    return this.authService.updateProfile(req.user.userId, body)
  }

  @Put('change-password')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(ChangePasswordResDto)
  changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() body: ChangePasswordBodyDto,
  ) {
    return this.authService.changePassword(req.user.userId, body)
  }
}
