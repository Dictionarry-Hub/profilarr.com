/**
 * Lowercase, strip diacritics, and split on anything non-alphanumeric.
 * Hyphenated terms ("WEB-DL") become separate tokens.
 */
export function tokenize(text: string): string[] {
	return text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.split(/[^a-z0-9]+/)
		.filter(Boolean);
}
