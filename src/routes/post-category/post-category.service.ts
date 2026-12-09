import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common'

import { PostCategoryRepo } from 'src/routes/post-category/post-category.repo.js'
import {
  CreatePostCategoryBodyType,
  GetPostCategoriesQueryType,
  UpdatePostCategoryBodyType,
} from 'src/routes/post-category/post-category.schema.js'

@Injectable()
export class PostCategoryService {
  constructor(private readonly postCategoryRepo: PostCategoryRepo) {}

  async list(query: GetPostCategoriesQueryType) {
    const data = await this.postCategoryRepo.findAll(query)
    return {
      data,
      total: data.length,
    }
  }

  async findById(id: number) {
    const category = await this.postCategoryRepo.findById(id)
    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục bài viết')
    }
    return category
  }

  async create(body: CreatePostCategoryBodyType) {
    const existing = await this.postCategoryRepo.findBySlug(body.slug)
    if (existing) {
      throw new UnprocessableEntityException([
        {
          field: 'slug',
          message: 'Slug danh mục bài viết đã tồn tại',
        },
      ])
    }
    return this.postCategoryRepo.create(body)
  }

  async update(id: number, body: UpdatePostCategoryBodyType) {
    const existing = await this.postCategoryRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục bài viết')
    }

    if (body.slug && body.slug !== existing.slug) {
      const duplicate = await this.postCategoryRepo.findBySlug(body.slug)
      if (duplicate && duplicate.id !== id) {
        throw new UnprocessableEntityException([
          {
            field: 'slug',
            message: 'Slug danh mục bài viết đã tồn tại',
          },
        ])
      }
    }

    return this.postCategoryRepo.update(id, body)
  }

  async delete(id: number) {
    const existing = await this.postCategoryRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục bài viết')
    }
    await this.postCategoryRepo.delete(id)
    return {
      message: 'Xóa danh mục bài viết thành công',
    }
  }
}
