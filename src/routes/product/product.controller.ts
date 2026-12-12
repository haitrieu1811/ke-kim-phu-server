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
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  CreateProductBodyDto,
  DeleteProductResDto,
  GetProductsQueryDto,
  GetProductsResDto,
  ProductParamsDto,
  ProductResDto,
  UpdateProductBodyDto,
} from 'src/routes/product/product.dto.js'
import { ProductService } from 'src/routes/product/product.service.js'
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from 'src/shared/guards/access-token.guard.js'

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  private getOrigin(req: Request) {
    const protocol = req.get('x-forwarded-proto') || req.protocol
    const host = req.get('x-forwarded-host') || req.get('host')
    return `${protocol}://${host}`
  }

  private resolveUrl(url: string | null, origin: string) {
    if (!url) return url
    const idx = url.indexOf('/media/static/')
    return idx !== -1 ? `${origin}${url.slice(idx)}` : url
  }

  private resolveImagesJson(images: string | null, origin: string) {
    if (!images) return images
    try {
      const parsed = JSON.parse(images) as unknown
      if (Array.isArray(parsed)) {
        const mapped = parsed.map((item) =>
          typeof item === 'string' ? this.resolveUrl(item, origin) : item,
        )
        return JSON.stringify(mapped)
      }
    } catch {
      // Giữ nguyên nếu không phải JSON array
    }
    return images
  }

  private mapProduct<T extends { thumbnail: string | null; images: string | null }>(
    product: T,
    origin: string,
  ): T {
    return {
      ...product,
      thumbnail: this.resolveUrl(product.thumbnail, origin),
      images: this.resolveImagesJson(product.images, origin),
    }
  }

  @Get()
  @ZodSerializerDto(GetProductsResDto)
  async list(@Query() query: GetProductsQueryDto, @Req() req: Request) {
    const result = await this.productService.list(query)
    const origin = this.getOrigin(req)
    return {
      ...result,
      data: result.data.map((item) => this.mapProduct(item, origin)),
    }
  }

  @Get('slug/:slug')
  @ZodSerializerDto(ProductResDto)
  async findBySlug(@Param('slug') slug: string, @Req() req: Request) {
    const product = await this.productService.findBySlug(slug)
    return this.mapProduct(product, this.getOrigin(req))
  }

  @Get(':id')
  @ZodSerializerDto(ProductResDto)
  async findById(@Param() params: ProductParamsDto, @Req() req: Request) {
    const product = await this.productService.findById(params.id)
    return this.mapProduct(product, this.getOrigin(req))
  }

  @Post()
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(ProductResDto)
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreateProductBodyDto,
  ) {
    const product = await this.productService.create(req.user.userId, body)
    return this.mapProduct(product, this.getOrigin(req))
  }

  @Put(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(ProductResDto)
  async update(
    @Req() req: AuthenticatedRequest,
    @Param() params: ProductParamsDto,
    @Body() body: UpdateProductBodyDto,
  ) {
    const product = await this.productService.update(
      params.id,
      req.user.userId,
      body,
    )
    return this.mapProduct(product, this.getOrigin(req))
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(DeleteProductResDto)
  delete(@Param() params: ProductParamsDto) {
    return this.productService.delete(params.id)
  }
}
