import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common'
import type { Request } from 'express'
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

  private getOrigin(req: Request) {
    const protocol = req.get('x-forwarded-proto') || req.protocol
    const host = req.get('x-forwarded-host') || req.get('host')
    return `${protocol}://${host}`
  }

  private resolveImageUrl(imageUrl: string, origin: string) {
    const mediaPathIndex = imageUrl.indexOf('/media/static/')
    if (mediaPathIndex !== -1) {
      return `${origin}${imageUrl.slice(mediaPathIndex)}`
    }
    return imageUrl
  }

  private mapBanner<T extends { imageUrl: string }>(banner: T, origin: string): T {
    return {
      ...banner,
      imageUrl: this.resolveImageUrl(banner.imageUrl, origin),
    }
  }

  @Get()
  @ZodSerializerDto(GetBannersResDto)
  async list(@Query() query: GetBannersQueryDto, @Req() req: Request) {
    const result = await this.bannerService.list(query)
    const origin = this.getOrigin(req)
    return {
      ...result,
      data: result.data.map((item) => this.mapBanner(item, origin)),
    }
  }

  @Get(':id')
  @ZodSerializerDto(BannerResDto)
  async findById(@Param() params: BannerParamsDto, @Req() req: Request) {
    const banner = await this.bannerService.findById(params.id)
    return this.mapBanner(banner, this.getOrigin(req))
  }

  @Post()
  @ZodSerializerDto(BannerResDto)
  async create(@Body() body: CreateBannerBodyDto, @Req() req: Request) {
    const banner = await this.bannerService.create(body)
    return this.mapBanner(banner, this.getOrigin(req))
  }

  @Put(':id')
  @ZodSerializerDto(BannerResDto)
  async update(
    @Param() params: BannerParamsDto,
    @Body() body: UpdateBannerBodyDto,
    @Req() req: Request,
  ) {
    const banner = await this.bannerService.update(params.id, body)
    return this.mapBanner(banner, this.getOrigin(req))
  }

  @Delete(':id')
  @ZodSerializerDto(DeleteBannerResDto)
  delete(@Param() params: BannerParamsDto) {
    return this.bannerService.delete(params.id)
  }
}
