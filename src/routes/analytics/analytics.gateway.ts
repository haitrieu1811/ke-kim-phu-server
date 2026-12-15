import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets'
import type { Server, Socket } from 'socket.io'

@WebSocketGateway({
  namespace: '/analytics',
  cors: {
    origin: true,
    credentials: true,
  },
})
export class AnalyticsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server

  // visitorId -> tập hợp các socket.id (hỗ trợ 1 khách mở nhiều tab cùng lúc)
  private readonly visitorSockets = new Map<string, Set<string>>()
  // socket.id -> visitorId (để dọn nhanh khi disconnect)
  private readonly socketToVisitor = new Map<string, string>()

  getOnlineCount(): number {
    return this.visitorSockets.size
  }

  private broadcastOnlineCount() {
    this.server?.emit('online-count', {
      onlineVisitors: this.getOnlineCount(),
    })
  }

  handleConnection(client: Socket) {
    const auth = (client.handshake.auth ?? {}) as {
      visitorId?: string
      role?: string
    }
    const queryRole = client.handshake.query?.role
    const isDashboardObserver =
      auth.role === 'dashboard' || queryRole === 'dashboard'

    if (!isDashboardObserver) {
      const visitorId =
        (typeof auth.visitorId === 'string' && auth.visitorId.trim()) ||
        client.id

      this.socketToVisitor.set(client.id, visitorId)
      const sockets = this.visitorSockets.get(visitorId) ?? new Set<string>()
      sockets.add(client.id)
      this.visitorSockets.set(visitorId, sockets)
      this.broadcastOnlineCount()
    } else {
      // Gửi ngay số lượng online hiện tại cho Dashboard vừa kết nối
      client.emit('online-count', {
        onlineVisitors: this.getOnlineCount(),
      })
    }
  }

  handleDisconnect(client: Socket) {
    const visitorId = this.socketToVisitor.get(client.id)
    if (!visitorId) return

    this.socketToVisitor.delete(client.id)
    const sockets = this.visitorSockets.get(visitorId)
    if (sockets) {
      sockets.delete(client.id)
      if (sockets.size === 0) {
        this.visitorSockets.delete(visitorId)
      }
    }
    this.broadcastOnlineCount()
  }
}
