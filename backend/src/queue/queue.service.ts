import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Queue } from './queue.entity';
import { Ticket, TicketPriority, TicketStatus } from './ticket.entity';
import { QueueGateway } from './queue.gateway';

const startOfDay = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// Les cas urgents passent devant, puis ordre d'arrivée
const byPriority = (a: Ticket, b: Ticket) =>
  a.priority === b.priority ? a.number - b.number : a.priority === 'urgent' ? -1 : 1;

// moyenne en minutes (1 décimale) à partir de durées en millisecondes
const avgMin = (ms: number[]) =>
  ms.length ? Math.round(ms.reduce((s, x) => s + x, 0) / ms.length / 6000) / 10 : 0;

@Injectable()
export class QueueService implements OnModuleInit {
  constructor(
    @InjectRepository(Queue) private queues: Repository<Queue>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    private gateway: QueueGateway,
  ) {}

  // Données de démonstration au premier lancement
  async onModuleInit() {
    if ((await this.queues.count()) === 0) {
      await this.queues.save([
        this.queues.create({ name: 'Médecine générale', doctor: 'Dr. Ben Salah', avgMinutes: 10 }),
        this.queues.create({ name: 'Pédiatrie', doctor: 'Dr. Trabelsi', avgMinutes: 15 }),
      ]);
    }
  }

  listQueues() {
    return this.queues.find({ order: { id: 'ASC' } });
  }

  createQueue(name: string, doctor = '', avgMinutes = 10) {
    return this.queues.save(this.queues.create({ name, doctor, avgMinutes }));
  }

  // État complet d'une file : infos, tickets du jour (avec position et
  // attente estimée) et statistiques. C'est ce qui est diffusé en temps réel.
  async getState(queueId: number) {
    const queue = await this.queues.findOneBy({ id: queueId });
    if (!queue) throw new NotFoundException('File introuvable');

    const today = await this.tickets.find({
      where: { queue: { id: queueId }, createdAt: MoreThanOrEqual(startOfDay()) },
      order: { number: 'ASC' },
    });

    const waiting = today.filter((t) => t.status === 'waiting').sort(byPriority);
    const position = new Map(waiting.map((t, i) => [t.id, i + 1]));

    const tickets = today.map((t) => ({
      id: t.id,
      number: t.number,
      customerName: t.customerName,
      status: t.status,
      priority: t.priority,
      createdAt: t.createdAt,
      calledAt: t.calledAt,
      position: position.get(t.id) ?? null,
      estimatedMinutes: position.has(t.id) ? position.get(t.id) * queue.avgMinutes : null,
    }));

    const count = (s: TicketStatus) => today.filter((t) => t.status === s).length;
    const stats = {
      total: today.length,
      waiting: waiting.length,
      called: count('called'),
      served: count('served'),
      cancelled: count('cancelled'),
      avgWaitMinutes: avgMin(today.filter((t) => t.calledAt).map((t) => +t.calledAt - +t.createdAt)),
      avgConsultMinutes: avgMin(
        today.filter((t) => t.calledAt && t.servedAt).map((t) => +t.servedAt - +t.calledAt),
      ),
    };

    return { queue, tickets, stats };
  }

  private async push(queueId: number) {
    this.gateway.broadcast(queueId, await this.getState(queueId));
  }

  // Transaction + verrou sur la file : deux patients simultanés
  // ne peuvent jamais obtenir le même numéro.
  async createTicket(queueId: number, customerName: string, priority: TicketPriority = 'normal') {
    const ticket = await this.tickets.manager.transaction(async (m) => {
      const queue = await m.findOne(Queue, {
        where: { id: queueId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!queue) throw new NotFoundException('File introuvable');
      if (!queue.isOpen) throw new BadRequestException('Cette file est fermée');

      const last = await m.findOne(Ticket, {
        where: { queue: { id: queueId }, createdAt: MoreThanOrEqual(startOfDay()) },
        order: { number: 'DESC' },
      });
      return m.save(
        m.create(Ticket, { customerName, priority, queue, number: (last?.number ?? 0) + 1 }),
      );
    });
    await this.push(queueId);
    return { id: ticket.id, number: ticket.number, queueId };
  }

  async updateStatus(ticketId: number, status: TicketStatus) {
    const ticket = await this.tickets.findOne({ where: { id: ticketId }, relations: ['queue'] });
    if (!ticket) throw new NotFoundException('Ticket introuvable');
    ticket.status = status;
    if (status === 'called') ticket.calledAt = new Date();
    if (status === 'served') {
      ticket.servedAt = new Date();
      if (!ticket.calledAt) ticket.calledAt = ticket.servedAt;
    }
    await this.tickets.save(ticket);
    await this.push(ticket.queue.id);
    return { id: ticket.id, status: ticket.status };
  }

  // Appelle le prochain patient (urgents d'abord)
  async callNext(queueId: number) {
    const waiting = await this.tickets.find({
      where: { queue: { id: queueId }, status: 'waiting', createdAt: MoreThanOrEqual(startOfDay()) },
    });
    if (!waiting.length) return null;
    return this.updateStatus(waiting.sort(byPriority)[0].id, 'called');
  }

  async toggleQueue(queueId: number) {
    const queue = await this.queues.findOneBy({ id: queueId });
    if (!queue) throw new NotFoundException('File introuvable');
    queue.isOpen = !queue.isOpen;
    await this.queues.save(queue);
    await this.push(queueId);
    return queue;
  }

  async getTicket(ticketId: number) {
    const t = await this.tickets.findOne({ where: { id: ticketId }, relations: ['queue'] });
    if (!t) throw new NotFoundException('Ticket introuvable');
    return { id: t.id, number: t.number, customerName: t.customerName, queueId: t.queue.id };
  }
}
