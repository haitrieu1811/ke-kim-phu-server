import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  BannerParamsDto,
  BannerResDto,
  CreateBannerBodyDto,
  DeleteBannerResDto,
  GetBannersQueryDto,
  GetBannersResDto,
  UpdateBannerBodyDto,
} from 'src/routes/banner/banner.dto.js'
import { BannerService } from 'src/routes/banner/banner.service.js'

@Controller('banners')
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  @Get()
  @ZodSerializerDto(GetBannersResDto)
  list(@Query() query: GetBannersQueryDto) {
    return this.bannerService.list(query)
  }

  @Get(':id')
  @ZodSerializerDto(BannerResDto)
  findById(@Param() params: BannerParamsDto) {
    return this.bannerService.findById(params.id)
  }

  @Post()
  @ZodSerializerDto(BannerResDto)
  create(@Body() body: CreateBannerBodyDto) {
    return this.bannerService.create(body)
  }

  @Put(':id')
  @ZodSerializerDto(BannerResDto)
  update(@Param() params: BannerParamsDto, @Body() body: UpdateBannerBodyDto) {
    return this.bannerService.update(params.id, body)
  }

  @Delete(':id')
  @ZodSerializerDto(DeleteBannerResDto)
  delete(@Param() params: BannerParamsDto) {
    return this.bannerService.delete(params.id)
  }
}
