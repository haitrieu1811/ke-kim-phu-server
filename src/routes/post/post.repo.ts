import { Injectable } from '@nestjs/common'

import {
  CreatePostBodyType,
  GetPostsQueryType,
  UpdatePostBodyType,
} from 'src/routes/post/post.schema.js'
import { toSlug } from 'src/shared/helpers/slug.helper.js'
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

  findBySlug(slug: string) {
    return this.prisma.post.findUnique({
      where: { slug },
      include: { translations: true },
    })
  }

  private async generateUniqueSlug(baseTitle: string, excludeId?: number) {
    const base = toSlug(baseTitle) || 'bai-viet'
    let candidate = base
    let counter = 1
    while (true) {
      const existing = await this.prisma.post.findUnique({
        where: { slug: candidate },
        select: { id: true },
      })
      if (!existing || existing.id === excludeId) return candidate
      candidate = `${base}-${counter++}`
    }
  }

  async create(authorId: number, data: CreatePostBodyType) {
    const { translations, slug: customSlug, ...postData } = data
    const viTitle =
      translations.find((t) => t.languageId === 'vi')?.title ||
      translations[0]?.title ||
      'bai-viet'
    const slug = await this.generateUniqueSlug(
      customSlug?.trim() ? customSlug.trim() : viTitle,
    )

    return this.prisma.post.create({
      data: {
        ...postData,
        slug,
        authorId,
        translations: {
          create: translations,
        },
      },
      include: { translations: true },
    })
  }

  async update(id: number, data: UpdatePostBodyType) {
    const { translations, slug: customSlug, ...postData } = data
    let slugUpdate: { slug?: string } = {}
    if (customSlug !== undefined) {
      if (customSlug && customSlug.trim()) {
        slugUpdate = { slug: await this.generateUniqueSlug(customSlug.trim(), id) }
      } else if (translations && translations.length > 0) {
        const viTitle =
          translations.find((t) => t.languageId === 'vi')?.title ||
          translations[0]?.title
        if (viTitle) {
          slugUpdate = { slug: await this.generateUniqueSlug(viTitle, id) }
        }
      }
    }
    return this.prisma.post.update({
      where: { id },
      data: {
        ...postData,
        ...slugUpdate,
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
