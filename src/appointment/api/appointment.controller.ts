import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { AppointmentService, FullWeek } from "../business/appointment.service";
import { CreateAppointmentDto } from "./dto/create-appointment.dto";
import { AppointmentDto } from "./dto/appointment.dto";

@Controller("appointments")
export class AppointmentController {
	constructor(private readonly appointmentService: AppointmentService) { }

	@Post()
	create(@Body() dto: CreateAppointmentDto): Promise<AppointmentDto> {
		return this.appointmentService.create({
			customer: dto.customer,
			serviceId: dto.serviceId,
			startAt: new Date(dto.startAt),
		})
	}

	@Get()
	findAll(): Promise<AppointmentDto[]> {
		return this.appointmentService.findAll();
	}

	@Get("customer/:id")
	findByCustomer(@Param("id") customerId: string): Promise<AppointmentDto[]> {
		return this.appointmentService.findByCustomer(customerId);
	}

	@Get("valid")
	findValidAppointments(@Query("date") date: string): Promise<FullWeek> {
		return this.appointmentService.findValidAppointments(new Date(date));
	}

}