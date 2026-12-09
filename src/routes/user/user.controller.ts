import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from 'src/shared/guards/access-token.guard.js'
import { AdminGuard } from 'src/shared/guards/admin.guard.js'
import { CreateUserBodyDTO, UpdateUserBodyDTO } from './user.dto.js'
import { UserService } from './user.service.js'

@Controller('users')
@UseGuards(AccessTokenGuard, AdminGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  list(@Query('search') search?: string) {
    return this.userService.list(search)
  }

  @Get(':id')
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.userService.getById(id)
  }

  @Post()
  create(@Body() body: CreateUserBodyDTO) {
    return this.userService.create(body)
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
    @Body() body: UpdateUserBodyDTO,
  ) {
    return this.userService.update(id, req.user.userId, body)
  }

  @Delete(':id')
  delete(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.userService.delete(id, req.user.userId)
  }
}
