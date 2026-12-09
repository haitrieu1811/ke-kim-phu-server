import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { RoleName } from 'src/generated/prisma/enums.js'
import { HashingService } from 'src/shared/services/hashing.service.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'
import type {
  CreateUserBodyType,
  UpdateUserBodyType,
} from './user.schema.js'

const USER_SELECT = {
  id: true,
  username: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashingService: HashingService,
  ) {}

  async list(search?: string) {
    const where: Record<string, unknown> = {}
    if (search?.trim()) {
      const s = search.trim()
      where.OR = [{ name: { contains: s } }, { username: { contains: s } }]
    }

    const users = await this.prisma.user.findMany({
      where,
      select: USER_SELECT,
      orderBy: { createdAt: 'desc' },
    })

    return {
      data: users,
      total: users.length,
    }
  }

  async getById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: USER_SELECT,
    })
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng')
    }
    return user
  }

  async create(body: CreateUserBodyType) {
    const existing = await this.prisma.user.findUnique({
      where: { username: body.username },
    })
    if (existing) {
      throw new ConflictException('Tên tài khoản đã tồn tại')
    }

    const hashedPassword = await this.hashingService.hash(body.password)
    return this.prisma.user.create({
      data: {
        username: body.username,
        password: hashedPassword,
        name: body.name,
        role: body.role,
      },
      select: USER_SELECT,
    })
  }

  async update(id: number, currentUserId: number, body: UpdateUserBodyType) {
    const existing = await this.prisma.user.findUnique({ where: { id } })
    if (!existing) {
      throw new NotFoundException('Không tìm thấy người dùng')
    }

    if (id === currentUserId && body.role && body.role !== RoleName.ADMIN) {
      throw new BadRequestException(
        'Bạn không thể tự hạ quyền ADMIN của chính mình',
      )
    }

    const data: Record<string, unknown> = {}
    if (body.name !== undefined) data.name = body.name
    if (body.role !== undefined) data.role = body.role
    if (body.password && body.password.trim().length > 0) {
      data.password = await this.hashingService.hash(body.password)
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: USER_SELECT,
    })
  }

  async delete(id: number, currentUserId: number) {
    if (id === currentUserId) {
      throw new BadRequestException('Bạn không thể tự xóa tài khoản của chính mình')
    }

    const existing = await this.prisma.user.findUnique({ where: { id } })
    if (!existing) {
      throw new NotFoundException('Không tìm thấy người dùng')
    }

    await this.prisma.user.delete({ where: { id } })
    return { message: 'Xóa tài khoản thành công' }
  }
}
