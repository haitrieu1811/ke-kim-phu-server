import { Injectable } from '@nestjs/common'

import {
  CreateProductBodyType,
  GetProductsQueryType,
  UpdateProductBodyType,
} from 'src/routes/product/product.schema.js'
import { toSlug } from 'src/shared/helpers/slug.helper.js'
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

  findBySlug(slug: string) {
    return this.prisma.product.findUnique({
      where: { slug },
      include: { translations: true },
    })
  }

  private async generateUniqueSlug(baseName: string, excludeId?: number) {
    const base = toSlug(baseName) || 'san-pham'
    let candidate = base
    let counter = 1
    while (true) {
      const existing = await this.prisma.product.findUnique({
        where: { slug: candidate },
        select: { id: true },
      })
      if (!existing || existing.id === excludeId) return candidate
      candidate = `${base}-${counter++}`
    }
  }

  async create(userId: number, data: CreateProductBodyType) {
    const { translations, slug: customSlug, ...productData } = data
    const viName =
      translations.find((t) => t.languageId === 'vi')?.name ||
      translations[0]?.name ||
      'san-pham'
    const slug = await this.generateUniqueSlug(
      customSlug?.trim() ? customSlug.trim() : viName,
    )

    return this.prisma.product.create({
      data: {
        ...productData,
        slug,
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

  async update(id: number, userId: number, data: UpdateProductBodyType) {
    const { translations, slug: customSlug, ...productData } = data
    let slugUpdate: { slug?: string } = {}
    if (customSlug !== undefined) {
      if (customSlug && customSlug.trim()) {
        slugUpdate = { slug: await this.generateUniqueSlug(customSlug.trim(), id) }
      } else if (translations && translations.length > 0) {
        const viName =
          translations.find((t) => t.languageId === 'vi')?.name ||
          translations[0]?.name
        if (viName) {
          slugUpdate = { slug: await this.generateUniqueSlug(viName, id) }
        }
      }
    }
    return this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        ...slugUpdate,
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
