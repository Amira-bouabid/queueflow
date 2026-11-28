import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { QueueService } from './queue.service';
import { CreateQueueDto, CreateTicketDto, UpdateStatusDto } from './queue.dto';
import { TicketPriority, TicketStatus } from './ticket.entity';

@Controller()
export class QueueController {
  constructor(private service: QueueService) {}

  @Get('queues') listQueues() { return this.service.listQueues(); }

  @Post('queues') createQueue(@Body() dto: CreateQueueDto) {
    return this.service.createQueue(dto.name, dto.doctor, dto.avgMinutes);
  }

  @Get('queues/:id/state')
  state(@Param('id', ParseIntPipe) id: number) { return this.service.getState(id); }

  @Patch('queues/:id/toggle')
  toggle(@Param('id', ParseIntPipe) id: number) { return this.service.toggleQueue(id); }

  @Post('queues/:id/tickets')
  createTicket(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateTicketDto) {
    return this.service.createTicket(id, dto.customerName, dto.priority as TicketPriority);
  }

  @Post('queues/:id/call-next')
  callNext(@Param('id', ParseIntPipe) id: number) { return this.service.callNext(id); }

  @Get('tickets/:id')
  ticket(@Param('id', ParseIntPipe) id: number) { return this.service.getTicket(id); }

  @Patch('tickets/:id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto) {
    return this.service.updateStatus(id, dto.status as TicketStatus);
  }
}
