import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Queue } from './queue.entity';

export type TicketStatus = 'waiting' | 'called' | 'served' | 'cancelled';
export type TicketPriority = 'normal' | 'urgent';

@Entity()
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  customerName: string;

  @Column()
  number: number; // numéro d'ordre, remis à zéro chaque jour

  @Column({ type: 'varchar', default: 'waiting' })
  status: TicketStatus;

  @Column({ type: 'varchar', default: 'normal' })
  priority: TicketPriority;

  @ManyToOne(() => Queue, (q) => q.tickets, { onDelete: 'CASCADE' })
  queue: Queue;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  calledAt: Date | null; // pour calculer l'attente réelle

  @Column({ type: 'timestamptz', nullable: true })
  servedAt: Date | null; // pour calculer la durée de consultation
}
