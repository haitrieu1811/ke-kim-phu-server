import { Injectable } from '@nestjs/common'
import type { Request } from 'express'
import { PrismaService } from 'src/shared/services/prisma.service.js'
import type { TrackPageViewBodyType } from './analytics.schema.js'

function detectDevice(ua: string): 'Mobile' | 'Tablet' | 'Desktop' {
  const lower = ua.toLowerCase()
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(lower)) {
    return 'Tablet'
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(lower)) {
    return 'Mobile'
  }
  return 'Desktop'
}

function detectBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge'
  if (/opr\/|opera/i.test(ua)) return 'Opera'
  if (/chrome|crios/i.test(ua)) return 'Chrome'
  if (/firefox|fxios/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua)) return 'Safari'
  return 'Other'
}

function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim()
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim()
  }
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

function isPrivateIp(ip: string): boolean {
  return (
    !ip ||
    ip === 'unknown' ||
    ip === '::1' ||
    ip === '127.0.0.1' ||
    ip.startsWith('::ffff:127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  )
}

@Injectable()
export class AnalyticsService {
  private readonly geoCache = new Map<
    string,
    { city: string | null; country: string | null }
  >()

  constructor(private readonly prisma: PrismaService) {}

  private async lookupLocation(
    rawIp: string,
    req: Request,
  ): Promise<{ city: string | null; country: string | null }> {
    // 1. Ưu tiên header từ Cloudflare / Vercel / reverse proxy nếu có
    const headerCity =
      (req.headers['cf-ipcity'] as string | undefined) ||
      (req.headers['x-vercel-ip-city'] as string | undefined)
    const headerCountry =
      (req.headers['cf-ipcountry'] as string | undefined) ||
      (req.headers['x-vercel-ip-country'] as string | undefined)

    if (headerCity || headerCountry) {
      return {
        city: headerCity ? decodeURIComponent(headerCity) : null,
        country: headerCountry || null,
      }
    }

    const cleanIp = rawIp.replace(/^::ffff:/, '')
    if (isPrivateIp(cleanIp)) {
      return { city: 'Localhost', country: 'Local' }
    }

    const cached = this.geoCache.get(cleanIp)
    if (cached) return cached

    try {
      const res = await fetch(
        `http://ip-api.com/json/${encodeURIComponent(cleanIp)}?fields=status,countryCode,city`,
        { signal: AbortSignal.timeout(3000) },
      )
      if (res.ok) {
        const data = (await res.json()) as {
          status?: string
          city?: string
          countryCode?: string
        }
        if (data.status === 'success') {
          const loc = {
            city: data.city || null,
            country: data.countryCode || null,
          }
          if (this.geoCache.size > 1000) this.geoCache.clear()
          this.geoCache.set(cleanIp, loc)
          return loc
        }
      }
    } catch {
      // Bỏ qua lỗi tra cứu vị trí để không chặn việc ghi nhận lượt xem
    }

    return { city: null, country: null }
  }

  private readonly activeVisitors = new Map<string, number>()
  private readonly ONLINE_WINDOW_MS = 60 * 1000

  heartbeat(visitorId: string) {
    if (visitorId?.trim()) {
      this.activeVisitors.set(visitorId.trim(), Date.now())
    }
    return { ok: true, onlineVisitors: this.getOnlineCount() }
  }

  getOnlineCount() {
    const cutoff = Date.now() - this.ONLINE_WINDOW_MS
    for (const [id, lastSeen] of this.activeVisitors.entries()) {
      if (lastSeen < cutoff) {
        this.activeVisitors.delete(id)
      }
    }
    return this.activeVisitors.size
  }

  async track(body: TrackPageViewBodyType, req: Request) {
    this.heartbeat(body.visitorId)
    const userAgent = req.headers['user-agent'] || ''
    const ip = extractClientIp(req)
    const device = detectDevice(userAgent)
    const browser = detectBrowser(userAgent)
    const { city, country } = await this.lookupLocation(ip, req)

    await this.prisma.pageView.create({
      data: {
        visitorId: body.visitorId,
        path: body.path,
        title: body.title?.trim() || null,
        referrer: body.referrer?.trim() || null,
        ip,
        city,
        country,
        userAgent: userAgent.slice(0, 500) || null,
        device,
        browser,
      },
    })

    return { ok: true }
  }

  async getSummary(params?: {
    days?: number
    from?: string
    to?: string
    path?: string
    search?: string
    limit?: number
  }) {
    const days = params?.days
    const limit = params?.limit ?? 20
    const now = new Date()
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    )

    let dateFilter: { gte?: Date; lte?: Date } | undefined
    if (params?.from || params?.to) {
      dateFilter = {}
      if (params.from) {
        const fromDate = new Date(`${params.from}T00:00:00`)
        if (!Number.isNaN(fromDate.getTime())) dateFilter.gte = fromDate
      }
      if (params.to) {
        const toDate = new Date(`${params.to}T23:59:59.999`)
        if (!Number.isNaN(toDate.getTime())) dateFilter.lte = toDate
      } else if (params.from) {
        const sameDayEnd = new Date(`${params.from}T23:59:59.999`)
        if (!Number.isNaN(sameDayEnd.getTime())) dateFilter.lte = sameDayEnd
      }
    } else if (days && days > 0) {
      dateFilter = {
        gte:
          days === 1
            ? startOfToday
            : new Date(now.getTime() - days * 24 * 60 * 60 * 1000),
      }
    }

    const baseWhere: Record<string, unknown> = {}
    if (dateFilter) baseWhere.createdAt = dateFilter
    if (params?.path) baseWhere.path = params.path

    const todayWhere: Record<string, unknown> = {
      createdAt: { gte: startOfToday },
    }
    if (params?.path) todayWhere.path = params.path

    const startOf7Days = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 6,
    )

    const sevenDayWhere: Record<string, unknown> = {
      createdAt: { gte: startOf7Days },
    }
    if (params?.path) sevenDayWhere.path = params.path

    const recentWhere: Record<string, unknown> = { ...baseWhere }
    if (params?.search?.trim()) {
      const s = params.search.trim()
      recentWhere.OR = [
        { path: { contains: s } },
        { title: { contains: s } },
        { ip: { contains: s } },
        { city: { contains: s } },
        { visitorId: { contains: s } },
      ]
    }

    const [
      totalViews,
      todayViews,
      uniqueVisitorsRaw,
      todayUniqueRaw,
      deviceGroups,
      topPagesRaw,
      recentViews,
      recentTotal,
      last7DaysViews,
      periodTimestamps,
    ] = await Promise.all([
      this.prisma.pageView.count({ where: baseWhere }),
      this.prisma.pageView.count({
        where: todayWhere,
      }),
      this.prisma.pageView.findMany({
        where: baseWhere,
        select: { visitorId: true },
        distinct: ['visitorId'],
      }),
      this.prisma.pageView.findMany({
        where: todayWhere,
        select: { visitorId: true },
        distinct: ['visitorId'],
      }),
      this.prisma.pageView.groupBy({
        by: ['device'],
        where: baseWhere,
        _count: { id: true },
      }),
      this.prisma.pageView.groupBy({
        by: ['path'],
        where: baseWhere,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.pageView.findMany({
        where: recentWhere,
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      this.prisma.pageView.count({
        where: recentWhere,
      }),
      this.prisma.pageView.findMany({
        where: sevenDayWhere,
        select: { createdAt: true },
      }),
      this.prisma.pageView.findMany({
        where: baseWhere,
        select: { createdAt: true },
      }),
    ])

    const dailyMap = new Map<string, number>()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
      const key = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
      dailyMap.set(key, 0)
    }
    for (const row of last7DaysViews) {
      const d = new Date(row.createdAt)
      const key = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
      if (dailyMap.has(key)) {
        dailyMap.set(key, (dailyMap.get(key) ?? 0) + 1)
      }
    }
    const dailyViews = Array.from(dailyMap.entries()).map(([date, views]) => ({
      date,
      views,
    }))

    const deviceStats = { Desktop: 0, Mobile: 0, Tablet: 0 }
    for (const g of deviceGroups) {
      if (g.device === 'Desktop' || g.device === 'Mobile' || g.device === 'Tablet') {
        deviceStats[g.device] = g._count.id
      }
    }

    const timeOfDayStats = {
      morning: 0, // Sáng: 05:00 - 11:59
      noon: 0, // Trưa: 12:00 - 13:59
      afternoon: 0, // Chiều: 14:00 - 17:59
      evening: 0, // Tối: 18:00 - 04:59
    }
    for (const row of periodTimestamps) {
      const d = new Date(row.createdAt)
      const vnHour = (d.getUTCHours() + 7) % 24
      if (vnHour >= 5 && vnHour < 12) timeOfDayStats.morning++
      else if (vnHour >= 12 && vnHour < 14) timeOfDayStats.noon++
      else if (vnHour >= 14 && vnHour < 18) timeOfDayStats.afternoon++
      else timeOfDayStats.evening++
    }

    return {
      totalViews,
      todayViews,
      uniqueVisitors: uniqueVisitorsRaw.length,
      todayUniqueVisitors: todayUniqueRaw.length,
      onlineVisitors: this.getOnlineCount(),
      deviceStats,
      timeOfDayStats,
      topPages: topPagesRaw.map((p) => ({
        path: p.path,
        views: p._count.id,
      })),
      dailyViews,
      recentViews,
      recentTotal,
    }
  }
}
