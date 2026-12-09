import { createZodDto } from 'nestjs-zod'

import {
  CreateProductBodySchema,
  DeleteProductResSchema,
  GetProductsQuerySchema,
  GetProductsResSchema,
  ProductParamsSchema,
  ProductSchema,
  UpdateProductBodySchema,
} from 'src/routes/product/product.schema.js'

export class GetProductsQueryDto extends createZodDto(GetProductsQuerySchema) {}
export class ProductParamsDto extends createZodDto(ProductParamsSchema) {}
export class CreateProductBodyDto extends createZodDto(CreateProductBodySchema) {}
export class UpdateProductBodyDto extends createZodDto(UpdateProductBodySchema) {}
export class ProductResDto extends createZodDto(ProductSchema) {}
export class GetProductsResDto extends createZodDto(GetProductsResSchema) {}
export class DeleteProductResDto extends createZodDto(DeleteProductResSchema) {}
