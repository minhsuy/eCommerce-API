import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
} from '@nestjs/websockets';

import { Server } from 'socket.io';

@WebSocketGateway({ namespace: '/chats' })
export class ChatGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('send-message')
  handleMessage(@MessageBody() data: string) {
    this.server.emit('receive-message', {
      data,
    });
  }
}
