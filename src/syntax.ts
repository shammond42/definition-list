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

export interface ListMarker {
	ordered: boolean;
	/** The first number of an ordered list item; 1 for unordered items. */
	start: number;
	/** The marker itself, such as "-" or "2.", without the space after it. */
	marker: string;
	/** Length of the marker plus the whitespace after it. */
	length: number;
}

const LIST_MARKER_REGEX = /^([-*+]|(\d+)\.)(\s+)\S/;

/** Reads a list marker from the start of a definition's content, if it has one. */
export function matchListMarker(content: string): ListMarker | null {
	const match = LIST_MARKER_REGEX.exec(content);
	if (!match) {
		return null;
	}
	const ordered = match[2] !== undefined;
	return {
		ordered,
		start: ordered ? Number(match[2]) : 1,
		marker: match[1],
		length: match[1].length + match[3].length,
	};
}
