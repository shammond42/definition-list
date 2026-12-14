export const CODE_BLOCK_DELIMITER = '```';
export const DEFINITION_REGEX = /^(\s*)([:~])\s/;
export const DEFINITION_WITH_CONTENT_REGEX = /^(\s*)([:~])\s(.+)/;
export const HEADING_REGEX = /^#+\s/;
export const LIST_ITEM_REGEX = /^\s*(\*|\+|-|\d+\.)\s/;
export const HORIZONTAL_RULE_REGEX = /^(-{3,}|\*{3,}|_{3,})/;

/** Markdown source lines that can never be a term (live preview). */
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

/** Rendered HTML lines that can never be a term (reading view). */
export function isNotTermHtml(content: string): boolean {
	return (
		content.match(/^#+\s/) !== null || // Heading
		content.match(/^\s*(-|\d+\.)\s/) !== null || // List item
		content.startsWith('>') || // Blockquote
		content.startsWith('<img') || // Image
		content.match(/^(-{3,}|\*{3,}|_{3,})/) !== null || // Horizontal rule
		content.startsWith('[^') || // Footnote
		content.includes('class="footnote-backref footnote-link"') || // Footnote backref
		content.startsWith('|') || // Table
		content.startsWith('$$') || // Math block
		content.startsWith('^') // Link reference
	);
}
