import { Injectable } from '@nestjs/common'

import {
  CreateProductBodyType,
  GetProductsQueryType,
  UpdateProductBodyType,
} from 'src/routes/product/product.schema.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class ProductRepo {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetProductsQueryType) {
    return this.prisma.product.findMany({
      where: {
        ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
        ...(query.showOnHome !== undefined
          ? { showOnHome: query.showOnHome }
          : {}),
        ...(query.categoryId ? { categoryId: query.categoryId } : {}),
        ...(query.search
          ? {
              translations: {
                some: { name: { contains: query.search } },
              },
            }
          : {}),
      },
      include: {
        translations: query.languageId
          ? { where: { languageId: query.languageId } }
          : true,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    })
  }

  findById(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
      include: { translations: true },
    })
  }

  create(userId: number, data: CreateProductBodyType) {
    const { translations, ...productData } = data
    return this.prisma.product.create({
      data: {
        ...productData,
        userId,
        translations: {
          create: translations.map((tr) => ({
            ...tr,
            authorId: userId,
          })),
        },
      },
      include: { translations: true },
    })
  }

  update(id: number, userId: number, data: UpdateProductBodyType) {
    const { translations, ...productData } = data
    return this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        ...(translations
          ? {
              translations: {
                upsert: translations.map((tr) => ({
                  where: {
                    uq_product_translation_lang: {
                      productId: id,
                      languageId: tr.languageId,
                    },
                  },
                  create: {
                    ...tr,
                    authorId: userId,
                  },
                  update: {
                    name: tr.name,
                    description: tr.description,
                    specifications: tr.specifications,
                    features: tr.features,
                    seoTitle: tr.seoTitle,
                    seoDescription: tr.seoDescription,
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
    return this.prisma.product.delete({
      where: { id },
    })
  }
}
