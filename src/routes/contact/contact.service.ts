import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service.js'
import type {
  CreateContactBodyType,
  UpdateContactReadBodyType,
} from './contact.schema.js'

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  private formatContact(item: {
    id: number
    fullName: string
    phone: string
    email: string | null
    interestedProducts: string
    note: string | null
    imageUrl: string | null
    isRead: boolean
    createdAt: Date
    updatedAt: Date
  }) {
    let parsedProducts: string[] = []
    try {
      const parsed = JSON.parse(item.interestedProducts) as unknown
      if (Array.isArray(parsed)) {
        parsedProducts = parsed.filter((x): x is string => typeof x === 'string')
      }
    } catch {
      parsedProducts = []
    }

    return {
      ...item,
      interestedProducts: parsedProducts,
    }
  }

  async create(body: CreateContactBodyType) {
    const created = await this.prisma.contactRequest.create({
      data: {
        fullName: body.fullName,
        phone: body.phone,
        email: body.email?.trim() || null,
        interestedProducts: JSON.stringify(body.interestedProducts),
        note: body.note?.trim() || null,
        imageUrl: body.imageUrl?.trim() || null,
      },
    })
    return this.formatContact(created)
  }

  async list(query?: { isRead?: string; search?: string }) {
    const where: Record<string, unknown> = {}
    if (query?.isRead === 'true') where.isRead = true
    if (query?.isRead === 'false') where.isRead = false

    if (query?.search?.trim()) {
      const s = query.search.trim()
      where.OR = [
        { fullName: { contains: s } },
        { phone: { contains: s } },
        { email: { contains: s } },
      ]
    }

    const [items, unreadCount] = await Promise.all([
      this.prisma.contactRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.contactRequest.count({
        where: { isRead: false },
      }),
    ])

    return {
      data: items.map((item) => this.formatContact(item)),
      total: items.length,
      unreadCount,
    }
  }

  async updateReadStatus(id: number, body: UpdateContactReadBodyType) {
    const existing = await this.prisma.contactRequest.findUnique({
      where: { id },
    })
    if (!existing) {
      throw new NotFoundException('Không tìm thấy yêu cầu liên hệ')
    }

    const updated = await this.prisma.contactRequest.update({
      where: { id },
      data: { isRead: body.isRead },
    })
    return this.formatContact(updated)
  }

  async markAllRead() {
    await this.prisma.contactRequest.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    })
    return { message: 'Đã đánh dấu tất cả là đã đọc' }
  }

  async delete(id: number) {
    const existing = await this.prisma.contactRequest.findUnique({
      where: { id },
    })
    if (!existing) {
      throw new NotFoundException('Không tìm thấy yêu cầu liên hệ')
    }
    await this.prisma.contactRequest.delete({ where: { id } })
    return { message: 'Xóa yêu cầu liên hệ thành công' }
  }
}
