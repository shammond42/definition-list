export const CODE_BLOCK_DELIMITER = '```';
export const DEFINITION_REGEX = /^(\s*)([:~])\s/;
export const DEFINITION_WITH_CONTENT_REGEX = /^(\s*)([:~])\s(.+)/;
export const HEADING_REGEX = /^#+\s/;
export const LIST_ITEM_REGEX = /^\s*(\*|\+|-|\d+\.)\s/;
export const HORIZONTAL_RULE_REGEX = /^(-{3,}|\*{3,}|_{3,})/;

/** Lines that can never be a term, whatever follows them. */
export function isNotTermSource(content: string): boolean {
	return (
		HEADING_REGEX.test(content) ||
		LIST_ITEM_REGEX.test(content) ||
		content.startsWith('![') ||
		HORIZONTAL_RULE_REGEX.test(content) ||
		content.startsWith('[^') ||
		content.startsWith('|') ||
		content.startsWith('$$') ||
		content.startsWith('^')
	);
}
