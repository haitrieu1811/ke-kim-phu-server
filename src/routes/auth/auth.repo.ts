import { Injectable } from '@nestjs/common'

import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class AuthRepo {
  constructor(private readonly prisma: PrismaService) {}

  findUserByUsername(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
    })
  }

  findUserById(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
    })
  }

  updateUser(
    id: number,
    data: { name?: string; username?: string; password?: string },
  ) {
    return this.prisma.user.update({
      where: { id },
      data,
    })
  }

  createRefreshToken(data: { token: string; userId: number; expiresAt: Date }) {
    return this.prisma.refreshToken.create({
      data,
    })
  }

  findUniqueRefreshToken(token: string) {
    return this.prisma.refreshToken.findUnique({
      where: { token },
    })
  }

  deleteRefreshToken(token: string) {
    return this.prisma.refreshToken.delete({
      where: { token },
    })
  }
}
