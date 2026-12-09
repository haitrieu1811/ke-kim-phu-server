import { createZodDto } from 'nestjs-zod'

import {
  CreateProductCategoryBodySchema,
  DeleteProductCategoryResSchema,
  GetProductCategoriesQuerySchema,
  GetProductCategoriesResSchema,
  ProductCategoryParamsSchema,
  ProductCategorySchema,
  UpdateProductCategoryBodySchema,
} from 'src/routes/product-category/product-category.schema.js'

export class GetProductCategoriesQueryDto extends createZodDto(
  GetProductCategoriesQuerySchema,
) {}
export class ProductCategoryParamsDto extends createZodDto(
  ProductCategoryParamsSchema,
) {}
export class CreateProductCategoryBodyDto extends createZodDto(
  CreateProductCategoryBodySchema,
) {}
export class UpdateProductCategoryBodyDto extends createZodDto(
  UpdateProductCategoryBodySchema,
) {}
export class ProductCategoryResDto extends createZodDto(
  ProductCategorySchema,
) {}
export class GetProductCategoriesResDto extends createZodDto(
  GetProductCategoriesResSchema,
) {}
export class DeleteProductCategoryResDto extends createZodDto(
  DeleteProductCategoryResSchema,
) {}
