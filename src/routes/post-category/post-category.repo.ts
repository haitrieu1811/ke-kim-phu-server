import { Injectable } from '@nestjs/common'

import {
  CreatePostCategoryBodyType,
  GetPostCategoriesQueryType,
  UpdatePostCategoryBodyType,
} from 'src/routes/post-category/post-category.schema.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class PostCategoryRepo {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetPostCategoriesQueryType) {
    return this.prisma.postCategory.findMany({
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
    return this.prisma.postCategory.findUnique({
      where: { id },
      include: { translations: true },
    })
  }

  findBySlug(slug: string) {
    return this.prisma.postCategory.findUnique({
      where: { slug },
    })
  }

  create(data: CreatePostCategoryBodyType) {
    const { translations, ...categoryData } = data
    return this.prisma.postCategory.create({
      data: {
        ...categoryData,
        translations: {
          create: translations,
        },
      },
      include: { translations: true },
    })
  }

  update(id: number, data: UpdatePostCategoryBodyType) {
    const { translations, ...categoryData } = data
    return this.prisma.postCategory.update({
      where: { id },
      data: {
        ...categoryData,
        ...(translations
          ? {
              translations: {
                upsert: translations.map((tr) => ({
                  where: {
                    uq_post_category_translation_lang: {
                      postCategoryId: id,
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
    return this.prisma.postCategory.delete({
      where: { id },
    })
  }
}
