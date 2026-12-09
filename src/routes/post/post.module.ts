import { Module } from '@nestjs/common'

import { PostController } from 'src/routes/post/post.controller.js'
import { PostRepo } from 'src/routes/post/post.repo.js'
import { PostService } from 'src/routes/post/post.service.js'

@Module({
  controllers: [PostController],
  providers: [PostService, PostRepo],
})
export class PostModule {}
