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
  UseGuards,
} from '@nestjs/common'
import { AccessTokenGuard } from 'src/shared/guards/access-token.guard.js'
import {
  CreateContactBodyDTO,
  UpdateContactReadBodyDTO,
} from './contact.dto.js'
import { ContactService } from './contact.service.js'

@Controller('contacts')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  create(@Body() body: CreateContactBodyDTO) {
    return this.contactService.create(body)
  }

  @Get()
  @UseGuards(AccessTokenGuard)
  list(@Query('isRead') isRead?: string, @Query('search') search?: string) {
    return this.contactService.list({ isRead, search })
  }

  @Put('mark-all-read')
  @UseGuards(AccessTokenGuard)
  markAllRead() {
    return this.contactService.markAllRead()
  }

  @Put(':id/read')
  @UseGuards(AccessTokenGuard)
  updateReadStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateContactReadBodyDTO,
  ) {
    return this.contactService.updateReadStatus(id, body)
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard)
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.contactService.delete(id)
  }
}
