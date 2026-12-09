import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common'

import { ProductCategoryRepo } from 'src/routes/product-category/product-category.repo.js'
import {
  CreateProductCategoryBodyType,
  GetProductCategoriesQueryType,
  UpdateProductCategoryBodyType,
} from 'src/routes/product-category/product-category.schema.js'

@Injectable()
export class ProductCategoryService {
  constructor(private readonly productCategoryRepo: ProductCategoryRepo) {}

  async list(query: GetProductCategoriesQueryType) {
    const data = await this.productCategoryRepo.findAll(query)
    return {
      data,
      total: data.length,
    }
  }

  async findById(id: number) {
    const category = await this.productCategoryRepo.findById(id)
    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục sản phẩm')
    }
    return category
  }

  async create(body: CreateProductCategoryBodyType) {
    const existing = await this.productCategoryRepo.findBySlug(body.slug)
    if (existing) {
      throw new UnprocessableEntityException([
        {
          field: 'slug',
          message: 'Slug danh mục sản phẩm đã tồn tại',
        },
      ])
    }
    return this.productCategoryRepo.create(body)
  }

  async update(id: number, body: UpdateProductCategoryBodyType) {
    const existing = await this.productCategoryRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục sản phẩm')
    }

    if (body.slug && body.slug !== existing.slug) {
      const duplicate = await this.productCategoryRepo.findBySlug(body.slug)
      if (duplicate && duplicate.id !== id) {
        throw new UnprocessableEntityException([
          {
            field: 'slug',
            message: 'Slug danh mục sản phẩm đã tồn tại',
          },
        ])
      }
    }

    return this.productCategoryRepo.update(id, body)
  }

  async delete(id: number) {
    const existing = await this.productCategoryRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục sản phẩm')
    }
    await this.productCategoryRepo.delete(id)
    return {
      message: 'Xóa danh mục sản phẩm thành công',
    }
  }
}
