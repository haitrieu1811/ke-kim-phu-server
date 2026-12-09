import { Injectable } from '@nestjs/common'

import {
  CreatePostBodyType,
  GetPostsQueryType,
  UpdatePostBodyType,
} from 'src/routes/post/post.schema.js'
import { PrismaService } from 'src/shared/services/prisma.service.js'

@Injectable()
export class PostRepo {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetPostsQueryType) {
    return this.prisma.post.findMany({
      where: {
        ...(query.isPublished !== undefined
          ? { isPublished: query.isPublished }
          : {}),
        ...(query.showOnHome !== undefined
          ? { showOnHome: query.showOnHome }
          : {}),
        ...(query.categoryId ? { categoryId: query.categoryId } : {}),
        ...(query.search
          ? {
              translations: {
                some: { title: { contains: query.search } },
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
    return this.prisma.post.findUnique({
      where: { id },
      include: { translations: true },
    })
  }

  create(authorId: number, data: CreatePostBodyType) {
    const { translations, ...postData } = data
    return this.prisma.post.create({
      data: {
        ...postData,
        authorId,
        translations: {
          create: translations,
        },
      },
      include: { translations: true },
    })
  }

  update(id: number, data: UpdatePostBodyType) {
    const { translations, ...postData } = data
    return this.prisma.post.update({
      where: { id },
      data: {
        ...postData,
        ...(translations
          ? {
              translations: {
                upsert: translations.map((tr) => ({
                  where: {
                    uq_post_translation_lang: {
                      postId: id,
                      languageId: tr.languageId,
                    },
                  },
                  create: tr,
                  update: {
                    title: tr.title,
                    content: tr.content,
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
    return this.prisma.post.delete({
      where: { id },
    })
  }
}
