import { Module } from '@nestjs/common'

import { PostCategoryController } from 'src/routes/post-category/post-category.controller.js'
import { PostCategoryRepo } from 'src/routes/post-category/post-category.repo.js'
import { PostCategoryService } from 'src/routes/post-category/post-category.service.js'

@Module({
  controllers: [PostCategoryController],
  providers: [PostCategoryService, PostCategoryRepo],
})
export class PostCategoryModule {}
