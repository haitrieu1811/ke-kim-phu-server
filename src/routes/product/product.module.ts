import { Module } from '@nestjs/common'

import { ProductController } from 'src/routes/product/product.controller.js'
import { ProductRepo } from 'src/routes/product/product.repo.js'
import { ProductService } from 'src/routes/product/product.service.js'

@Module({
  controllers: [ProductController],
  providers: [ProductService, ProductRepo],
})
export class ProductModule {}
