import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  LoginBodyDto,
  LoginResDto,
  LogoutBodyDto,
  LogoutResDto,
  RefreshTokenBodyDto,
  RefreshTokenResDto,
} from 'src/routes/auth/auth.dto.js'
import { AuthService } from 'src/routes/auth/auth.service.js'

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
}
