import { Injectable } from '@nestjs/common'

import {
  CreateProductCategoryBodyType,
  GetProductCategoriesQueryType,
  UpdateProductCategoryBodyType,
} from 'src/routes/product-category/product-category.schema.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class ProductCategoryRepo {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetProductCategoriesQueryType) {
    return this.prisma.productCategory.findMany({
      where: {
        ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
        ...(query.search
          ? {
              OR: [
                { slug: { contains: query.search } },
                {
                  translations: {
                    some: { name: { contains: query.search } },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        translations: query.languageId
          ? { where: { languageId: query.languageId } }
          : true,
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    })
  }

  findById(id: number) {
    return this.prisma.productCategory.findUnique({
      where: { id },
      include: { translations: true },
    })
  }

  findBySlug(slug: string) {
    return this.prisma.productCategory.findUnique({
      where: { slug },
    })
  }

  create(data: CreateProductCategoryBodyType) {
    const { translations, ...categoryData } = data
    return this.prisma.productCategory.create({
      data: {
        ...categoryData,
        translations: {
          create: translations,
        },
      },
      include: { translations: true },
    })
  }

  update(id: number, data: UpdateProductCategoryBodyType) {
    const { translations, ...categoryData } = data
    return this.prisma.productCategory.update({
      where: { id },
      data: {
        ...categoryData,
        ...(translations
          ? {
              translations: {
                upsert: translations.map((tr) => ({
                  where: {
                    uq_product_category_translation_lang: {
                      productCategoryId: id,
                      languageId: tr.languageId,
                    },
                  },
                  create: tr,
                  update: {
                    name: tr.name,
                    description: tr.description,
                  },
                })),
              },
            }
          : {}),
      },
      include: { translations: true },
    })
  }

  delete(id: number) {
    return this.prisma.productCategory.delete({
      where: { id },
    })
  }
}
