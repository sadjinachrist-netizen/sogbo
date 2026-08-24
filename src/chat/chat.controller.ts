import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Chat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post('conversation/:reservationId')
  @ApiOperation({ summary: 'Ouvrir/récupérer une conversation pour une réservation' })
  getOrCreate(@Param('reservationId') reservationId: string) {
    return this.chatService.getOrCreateConversation(reservationId);
  }

  @Get('conversation/:conversationId/messages')
  @ApiOperation({ summary: 'Historique des messages d\'une conversation' })
  getMessages(@Param('conversationId') conversationId: string) {
    return this.chatService.getMessages(conversationId);
  }

  @Get('my-conversations')
  @ApiOperation({ summary: 'Mes conversations' })
  myConversations(@Request() req: any) {
    return this.chatService.getMyConversations(req.user.id);
  }
}