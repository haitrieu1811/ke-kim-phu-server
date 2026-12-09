import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  CreateProductCategoryBodyDto,
  DeleteProductCategoryResDto,
  GetProductCategoriesQueryDto,
  GetProductCategoriesResDto,
  ProductCategoryParamsDto,
  ProductCategoryResDto,
  UpdateProductCategoryBodyDto,
} from 'src/routes/product-category/product-category.dto.js'
import { ProductCategoryService } from 'src/routes/product-category/product-category.service.js'
import { AccessTokenGuard } from 'src/shared/guards/access-token.guard.js'

@Controller('product-categories')
export class ProductCategoryController {
  constructor(
    private readonly productCategoryService: ProductCategoryService,
  ) {}

  @Get()
  @ZodSerializerDto(GetProductCategoriesResDto)
  list(@Query() query: GetProductCategoriesQueryDto) {
    return this.productCategoryService.list(query)
  }

  @Get(':id')
  @ZodSerializerDto(ProductCategoryResDto)
  findById(@Param() params: ProductCategoryParamsDto) {
    return this.productCategoryService.findById(params.id)
  }

  @Post()
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(ProductCategoryResDto)
  create(@Body() body: CreateProductCategoryBodyDto) {
    return this.productCategoryService.create(body)
  }

  @Put(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(ProductCategoryResDto)
  update(
    @Param() params: ProductCategoryParamsDto,
    @Body() body: UpdateProductCategoryBodyDto,
  ) {
    return this.productCategoryService.update(params.id, body)
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(DeleteProductCategoryResDto)
  delete(@Param() params: ProductCategoryParamsDto) {
    return this.productCategoryService.delete(params.id)
  }
}
