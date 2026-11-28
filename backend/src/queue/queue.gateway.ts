import {
  ConnectedSocket, MessageBody, SubscribeMessage,
  WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

// Une room Socket.io par file : seuls les écrans qui suivent
// cette file reçoivent ses mises à jour.
@WebSocketGateway({ cors: { origin: '*' } })
export class QueueGateway {
  @WebSocketServer() server: Server;

  @SubscribeMessage('queue:join')
  join(@MessageBody() queueId: number, @ConnectedSocket() client: Socket) {
    client.join(`queue:${queueId}`);
  }

  @SubscribeMessage('queue:leave')
  leave(@MessageBody() queueId: number, @ConnectedSocket() client: Socket) {
    client.leave(`queue:${queueId}`);
  }

  broadcast(queueId: number, state: unknown) {
    this.server.to(`queue:${queueId}`).emit('queue:update', { queueId, state });
  }
}
