import { Module } from '@nestjs/common'

import { ProductCategoryController } from 'src/routes/product-category/product-category.controller.js'
import { ProductCategoryRepo } from 'src/routes/product-category/product-category.repo.js'
import { ProductCategoryService } from 'src/routes/product-category/product-category.service.js'

@Module({
  controllers: [ProductCategoryController],
  providers: [ProductCategoryService, ProductCategoryRepo],
})
export class ProductCategoryModule {}
