import { Injectable, NotFoundException } from '@nestjs/common'

import { ProductRepo } from 'src/routes/product/product.repo.js'
import {
  CreateProductBodyType,
  GetProductsQueryType,
  UpdateProductBodyType,
} from 'src/routes/product/product.schema.js'

@Injectable()
export class ProductService {
  constructor(private readonly productRepo: ProductRepo) {}

  async list(query: GetProductsQueryType) {
    const data = await this.productRepo.findAll(query)
    return {
      data,
      total: data.length,
    }
  }

  async findById(id: number) {
    const product = await this.productRepo.findById(id)
    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm')
    }
    return product
  }

  async findBySlug(slug: string) {
    const product = await this.productRepo.findBySlug(slug)
    if (!product || !product.isActive) {
      throw new NotFoundException('Không tìm thấy sản phẩm')
    }
    return product
  }

  create(userId: number, body: CreateProductBodyType) {
    return this.productRepo.create(userId, body)
  }

  async update(id: number, userId: number, body: UpdateProductBodyType) {
    const existing = await this.productRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy sản phẩm')
    }
    return this.productRepo.update(id, userId, body)
  }

  async delete(id: number) {
    const existing = await this.productRepo.findById(id)
    if (!existing) {
      throw new NotFoundException('Không tìm thấy sản phẩm')
    }
    await this.productRepo.delete(id)
    return {
      message: 'Xóa sản phẩm thành công',
    }
  }
}
