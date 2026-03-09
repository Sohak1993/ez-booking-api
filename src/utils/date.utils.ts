export function computeStartOfWeek(d: Date): Date {
	const date = new Date(d);
	date.setHours(0, 0, 0, 0);

	const day = date.getDay();
	const diffToMonday = (day + 6) % 7

	const monday = new Date(date);
	monday.setDate(date.getDate() - diffToMonday);

	return monday;
}

export function computeEndOfWeek(monday: Date): Date {
	const end = new Date(monday);

	end.setDate(monday.getDate() + 7);
	end.setHours(0, 0, 0, 0);

	return end;
}