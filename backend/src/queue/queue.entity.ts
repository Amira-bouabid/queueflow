import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ticket } from './ticket.entity';

// Une "file" = un médecin / un service de la clinique
@Entity()
export class Queue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string; // ex : Médecine générale

  @Column({ default: '' })
  doctor: string; // ex : Dr. Ben Salah

  @Column({ default: 10 })
  avgMinutes: number; // durée moyenne prévue d'une consultation

  @Column({ default: true })
  isOpen: boolean; // la file accepte-t-elle de nouveaux patients ?

  @OneToMany(() => Ticket, (t) => t.queue)
  tickets: Ticket[];
}
