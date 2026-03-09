import { ICustomer } from './customer.interface';

export interface ICreateAppointment {
	customer: ICustomer;
	serviceId: number;
	startAt: Date;
}
