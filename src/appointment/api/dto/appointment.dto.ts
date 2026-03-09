import { CustomerDto } from './customer.dto';

export class AppointmentDto {
	id: number;
	startAt: Date;
	customer?: CustomerDto;
	serviceId: number;
}
