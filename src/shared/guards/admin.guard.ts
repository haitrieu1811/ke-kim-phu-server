import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common'
import { RoleName } from 'src/generated/prisma/enums.js'
import type { AuthenticatedRequest } from 'src/shared/guards/access-token.guard.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const userId = request.user?.userId
    if (!userId) {
      throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này')
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    })

    if (!user || user.role !== RoleName.ADMIN) {
      throw new ForbiddenException(
        'Chỉ quản trị viên (ADMIN) mới có quyền quản lý tài khoản người dùng',
      )
    }

    return true
  }
}
