import { createZodDto } from 'nestjs-zod'

import {
  CreatePostBodySchema,
  DeletePostResSchema,
  GetPostsQuerySchema,
  GetPostsResSchema,
  PostParamsSchema,
  PostSchema,
  UpdatePostBodySchema,
} from 'src/routes/post/post.schema.js'

export class GetPostsQueryDto extends createZodDto(GetPostsQuerySchema) {}
export class PostParamsDto extends createZodDto(PostParamsSchema) {}
export class CreatePostBodyDto extends createZodDto(CreatePostBodySchema) {}
export class UpdatePostBodyDto extends createZodDto(UpdatePostBodySchema) {}
export class PostResDto extends createZodDto(PostSchema) {}
export class GetPostsResDto extends createZodDto(GetPostsResSchema) {}
export class DeletePostResDto extends createZodDto(DeletePostResSchema) {}
