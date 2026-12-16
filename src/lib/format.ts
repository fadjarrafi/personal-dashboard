/**
 * Format integer rupiah → "Rp 15.000". Client-safe (dipakai di komponen).
 */
export function formatRupiah(amount: number): string {
	const n = Math.round(amount);
	return 'Rp ' + n.toLocaleString('id-ID');
}

/**
 * Parse "Rp 15.000" / "15000" / "15,000.50" → integer rupiah, atau NaN kalau gagal.
 */
export function parseRupiah(input: string): number {
	if (!input) return NaN;
	const cleaned = input
		.replace(/\s/g, '')
		.replace(/^Rp\.?/i, '')
		.replace(/[,.](\d{1,2})$/, '')
		.replace(/[.,]/g, '');
	const n = Number.parseInt(cleaned, 10);
	return Number.isFinite(n) ? n : NaN;
}

/** "1 day" / "3 days". */
export function plural(n: number, one: string, many = one + 's'): string {
	return `${n} ${n === 1 ? one : many}`;
}

/** Human due phrase from a day offset: "Due today", "2 days overdue", "Due in 3 days". */
export function dueLabel(days: number): string {
	if (days < 0) return `${plural(Math.abs(days), 'day')} overdue`;
	if (days === 0) return 'Due today';
	if (days === 1) return 'Due tomorrow';
	return `Due in ${plural(days, 'day')}`;
}

/** "18 Dec" this year, "18 Dec 2027" otherwise. */
export function shortDate(iso: string): string {
	const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
	if (Number.isNaN(d.getTime())) return iso;
	const sameYear = d.getFullYear() === new Date().getFullYear();
	return d.toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: sameYear ? undefined : 'numeric'
	});
}
