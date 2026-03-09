import { Type } from 'class-transformer';
import {
	IsEmail,
	IsISO8601,
	IsInt,
	IsNotEmpty,
	IsString,
	Matches,
	Min,
	ValidateNested,
} from 'class-validator';

export class CustomerInputDto {
	@IsString()
	@IsNotEmpty()
		name!: string;

	@IsEmail()
		email!: string;

	@IsString()
	@Matches(/^\+?[0-9\s().-]{7,20}$/)
		phone!: string;
}

export class CreateAppointmentDto {
	@ValidateNested()
	@Type(() => CustomerInputDto)
		customer!: CustomerInputDto;

	@IsInt()
	@Min(1)
		serviceId!: number;

	@IsISO8601()
		startAt!: string;
}
