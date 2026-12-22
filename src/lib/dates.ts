const monthNames = [
	'ene',
	'feb',
	'mar',
	'abr',
	'may',
	'jun',
	'jul',
	'ago',
	'sep',
	'oct',
	'nov',
	'dic',
] as const;

const englishMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] as const;

export function formatYearMonth(ym: string, locale: 'es' | 'en' = 'es'): string {
	const [yearStr, monthStr] = ym.split('-');
	const year = Number(yearStr);
	const month = Number(monthStr);
	if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
		return ym;
	}
	return `${(locale === 'en' ? englishMonths : monthNames)[month - 1]} ${year}`;
}

export function formatDateRange(start: string, end?: string, locale: 'es' | 'en' = 'es'): string {
	if (!end) return `${formatYearMonth(start, locale)} · ${locale === 'en' ? 'Present' : 'Actualidad'}`;
	return `${formatYearMonth(start, locale)} · ${formatYearMonth(end, locale)}`;
}
