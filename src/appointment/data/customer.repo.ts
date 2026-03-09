import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ICustomer } from '../interfaces/customer.interface';
import { Customer } from '@prisma/client';

@Injectable()
export class CustomerRepo {
	constructor(private readonly prisma: PrismaService) {}

	create(data: ICustomer) {
		return this.prisma.customer.create({ data });
	}

	upsertByEmail(data: {
		email: string;
		phone: string;
		name: string;
	}): Promise<Customer> {
		return this.prisma.customer.upsert({
			where: { email: data.email },

			create: {
				email: data.email,
				name: data.name,
				phone: data.phone,
			},

			update: {
				name: data.name,
				phone: data.phone,
			},
		});
	}

	getByEmail(email: string): Promise<Customer | null> {
		return this.prisma.customer.findUnique({
			where: { email },
		});
	}
}
