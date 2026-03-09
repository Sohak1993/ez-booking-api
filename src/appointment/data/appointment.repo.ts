import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OpeningRule, Prisma } from '@prisma/client';
import { computeStartOfWeek, computeEndOfWeek } from 'src/utils/date.utils';

export type AppointmentWithCustomer = Prisma.AppointmentGetPayload<{
	include: { customer: true };
}>;

export type AppointmentWithService = Prisma.AppointmentGetPayload<{
	include: { service: true };
}>;

@Injectable()
export class AppointmentRepo {
	constructor(private readonly prisma: PrismaService) { }

	create(data: {
		customerId: number;
		serviceId: number;
		startAt: Date;
	}): Promise<AppointmentWithCustomer> {
		return this.prisma.appointment.create({
			data,
			include: { customer: true },
		});
	}

	findAll(): Promise<AppointmentWithCustomer[]> {
		return this.prisma.appointment.findMany({
			include: { customer: true },
		});
	}

	findByCustomerId(customerId: number): Promise<AppointmentWithCustomer[]> {
		return this.prisma.appointment.findMany({
			where: { customerId },
			include: { customer: true },
		});
	}

	findByWeek(date: Date): Promise<AppointmentWithService[]> {
		const startOfWeek: Date = computeStartOfWeek(date);
		const endOfWeek: Date = computeEndOfWeek(startOfWeek);

		return this.prisma.appointment.findMany({
			where: {
				startAt: {
					gte: startOfWeek,
					lte: endOfWeek,
				},
			},
			include: { service: true },
		});
	}

	findOpeningRules(): Promise<OpeningRule[]> {
		return this.prisma.openingRule.findMany();
	}
}
