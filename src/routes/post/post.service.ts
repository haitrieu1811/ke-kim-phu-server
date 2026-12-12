import { Injectable, NotFoundException } from '@nestjs/common'

import { PostRepo } from 'src/routes/post/post.repo.js'
import {
  CreatePostBodyType,
  GetPostsQueryType,
  UpdatePostBodyType,
} from 'src/routes/post/post.schema.js'

@Injectable()
export class PostService {
  constructor(private readonly postRepo: PostRepo) {}

  async list(query: GetPostsQueryType) {
    const data = await this.postRepo.findAll(query)
    return {
      data,
      total: data.length,
    }
  }

  async findById(id: number) {
    const post = await this.postRepo.findById(id)
    if (!post) {
      throw new NotFoundException('Không tìm thấy bài viết')
    }
    return post
  }

  async findBySlug(slug: string) {
    const post = await this.postRepo.findBySlug(slug)
    if (!post || !post.isPublished) {
      throw new NotFoundException('Không tìm thấy bài viết')
    }
    return post
  }

  create(authorId: number, body: CreatePostBodyType) {
    return this.postRepo.create(authorId, body)
  }

  async update(id: number, body: UpdatePostBodyType) {
    const existing = await this.postRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy bài viết')
    }
    return this.postRepo.update(id, body)
  }

  async delete(id: number) {
    const existing = await this.postRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy bài viết')
    }
    await this.postRepo.delete(id)
    return {
      message: 'Xóa bài viết thành công',
    }
  }
}
