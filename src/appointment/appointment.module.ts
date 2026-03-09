import { Module } from '@nestjs/common';
import { AppointmentController } from './api/appointment.controller';
import { AppointmentService } from './business/appointment.service';
import { AppointmentRepo } from './data/appointment.repo';
import { CustomerRepo } from './data/customer.repo';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
	controllers: [AppointmentController],
	providers: [
		AppointmentService,
		AppointmentRepo,
		CustomerRepo,
		PrismaService,
	],
})
export class AppointmentModule {}
