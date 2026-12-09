import { createZodDto } from 'nestjs-zod'

import {
  CreatePostCategoryBodySchema,
  DeletePostCategoryResSchema,
  GetPostCategoriesQuerySchema,
  GetPostCategoriesResSchema,
  PostCategoryParamsSchema,
  PostCategorySchema,
  UpdatePostCategoryBodySchema,
} from 'src/routes/post-category/post-category.schema.js'

export class GetPostCategoriesQueryDto extends createZodDto(
  GetPostCategoriesQuerySchema,
) {}
export class PostCategoryParamsDto extends createZodDto(
  PostCategoryParamsSchema,
) {}
export class CreatePostCategoryBodyDto extends createZodDto(
  CreatePostCategoryBodySchema,
) {}
export class UpdatePostCategoryBodyDto extends createZodDto(
  UpdatePostCategoryBodySchema,
) {}
export class PostCategoryResDto extends createZodDto(PostCategorySchema) {}
export class GetPostCategoriesResDto extends createZodDto(
  GetPostCategoriesResSchema,
) {}
export class DeletePostCategoryResDto extends createZodDto(
  DeletePostCategoryResSchema,
) {}
