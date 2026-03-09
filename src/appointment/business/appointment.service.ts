import { Injectable } from "@nestjs/common";
import {
	AppointmentRepo,
	AppointmentWithCustomer,
	AppointmentWithService,
} from "../data/appointment.repo";
import { ICreateAppointment } from "../interfaces/create-appointment.interface";
import { CustomerRepo } from "../data/customer.repo";
import { Customer, OpeningRule } from "@prisma/client";
import { AppointmentDto } from "../api/dto/appointment.dto";
import { computeStartOfWeek } from "src/utils/date.utils";

const WEEKDAY_MAP = [
	'SUN',
	'MON',
	'TUE',
	'WED',
	'THU',
	'FRI',
	'SAT'
] as const;

export type DaySlot = {
	startAt: Date;
	isAvailable: boolean;
}

export type FullDay = {
	date: Date,
	weekDay: number,
	isOpen: boolean,
	slots: DaySlot[];
}

export type FullWeek = FullDay[]

@Injectable()
export class AppointmentService {
	constructor(
		private readonly appointmentRepo: AppointmentRepo,
		private readonly customerRepo: CustomerRepo,
	) { }

	async create(input: ICreateAppointment): Promise<AppointmentDto> {
		const customer: Customer = await this.customerRepo.upsertByEmail({
			email: input.customer.email,
			phone: input.customer.phone,
			name: input.customer.name,
		});

		const appointment: AppointmentWithCustomer =
			await this.appointmentRepo.create({
				customerId: customer.id,
				serviceId: input.serviceId,
				startAt: input.startAt,
			});

		return appointment;
	}

	async findAll(): Promise<AppointmentDto[]> {
		return this.appointmentRepo.findAll();
	}

	async findByCustomer(customerId: string): Promise<AppointmentDto[]> {
		return this.appointmentRepo.findByCustomerId(parseInt(customerId, 10));
	}

	async findValidAppointments(date: Date): Promise<FullWeek> {
		const weekAppointments = await this.appointmentRepo.findByWeek(date);
		const oppeningRules = await this.appointmentRepo.findOpeningRules();

		const fullWeek = this.fillWeek(date, oppeningRules);

		fullWeek.forEach((fw) => {
			if (fw.isOpen) {
				fw.slots = this.fillSlot(fw.date, oppeningRules, weekAppointments);
			}
		});

		return fullWeek;
	}

	private fillSlot(
		date: Date,
		oppeningRules: OpeningRule[],
		weekAppointments: AppointmentWithService[],
	): DaySlot[] {
		const dayOpeningRule = oppeningRules.find(
			(or) => or.weekday === WEEKDAY_MAP[date.getDay()],
		);

		if (!dayOpeningRule || dayOpeningRule.isClosed) {
			return [];
		}

		const startMin = Number(dayOpeningRule.dayStartMin ?? 0);
		const endMin = Number(dayOpeningRule.dayEndMin ?? 24 * 60);
		const breakStart =
			dayOpeningRule.breakStartMin != null
				? Number(dayOpeningRule.breakStartMin)
				: null;
		const breakEnd =
			dayOpeningRule.breakEndMin != null
				? Number(dayOpeningRule.breakEndMin)
				: null;

		const slots: DaySlot[] = [];
		const baseDate = new Date(date);
		baseDate.setHours(0, 0, 0, 0);

		const latestStartMin = endMin - 2 * 15;

		for (let minutes = startMin; minutes < latestStartMin; minutes += 15) {
			if (
				breakStart != null &&
				breakEnd != null &&
				minutes >= breakStart &&
				minutes < breakEnd
			) {
				continue;
			}

			const slotDate = new Date(baseDate);
			slotDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
			const isAvailable = this.isSlotAvailable(slotDate, weekAppointments);
			slots.push({ startAt: slotDate, isAvailable });
		}

		return slots.filter((slot) => slot.isAvailable);
	}

	private isSlotAvailable(
		slotStart: Date,
		weekAppointments: AppointmentWithService[],
		requiredConsecutiveSlots = 2,
	): boolean {
		const slotDurationMin = 15;
		const slotEnd = new Date(slotStart);
		slotEnd.setMinutes(slotEnd.getMinutes() + requiredConsecutiveSlots * slotDurationMin);

		for (const appointment of weekAppointments) {
			const apptStart = appointment.startAt;
			const apptEnd = new Date(apptStart);
			apptEnd.setMinutes(
				apptEnd.getMinutes() + Number(appointment.service.duration * slotDurationMin),
			);

			const overlaps =
				apptStart.getTime() < slotEnd.getTime() &&
				apptEnd.getTime() > slotStart.getTime();

			if (overlaps) {
				return false;
			}
		}
		return true;
	}

	private fillWeek(date: Date, oppeningRules: OpeningRule[]): FullWeek {
		const fullWeek: FullWeek = [];
		const monday: Date = computeStartOfWeek(date);

		for (let i = 0; i < 7; i++) {
			const dayDate = new Date(monday);
			dayDate.setDate(monday.getDate() + i);

			const jsWeekDay = dayDate.getDay();
			const dbWeekDay = WEEKDAY_MAP[jsWeekDay];
			const dayIsOpen = !oppeningRules.find((rule) => rule.weekday === dbWeekDay)?.isClosed;

			fullWeek[i] = {
				date: dayDate,
				weekDay: jsWeekDay,
				isOpen: dayIsOpen,
				slots: [],
			};
		}
		return fullWeek;
	}

}
