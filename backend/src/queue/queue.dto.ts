import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateQueueDto {
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsString() doctor?: string;
  @IsOptional() @IsInt() @Min(1) @Max(120) avgMinutes?: number;
}

export class CreateTicketDto {
  @IsString() @IsNotEmpty() customerName: string;
  @IsOptional() @IsIn(['normal', 'urgent']) priority?: string;
}

export class UpdateStatusDto {
  @IsIn(['waiting', 'called', 'served', 'cancelled']) status: string;
}
