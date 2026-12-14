import { CODE_BLOCK_DELIMITER, DEFINITION_REGEX, isNotTermSource } from '../syntax';

export type ClassifiedLine =
	| { kind: 'other' }
	| { kind: 'term' }
	| { kind: 'definition'; indent: string; marker: string };

const OTHER: ClassifiedLine = { kind: 'other' };
const TERM: ClassifiedLine = { kind: 'term' };

/**
 * Decides, for every line of a markdown document, whether it is a definition
 * list term, a definition, or neither.
 */
export function classifyLines(lines: readonly string[]): ClassifiedLine[] {
	const result: ClassifiedLine[] = [];

	let inCodeBlock = false;
	let lastLineWasTerm = false;
	let lastLineWasDefinition = false;

	for (let i = 0; i < lines.length; i++) {
		const lineText = lines[i];
		const trimmedLineText = lineText.trim();

		if (trimmedLineText.startsWith(CODE_BLOCK_DELIMITER)) {
			inCodeBlock = !inCodeBlock;
			lastLineWasTerm = false;
			lastLineWasDefinition = false;
			result.push(OTHER);
			continue;
		}

		if (inCodeBlock) {
			lastLineWasTerm = false;
			lastLineWasDefinition = false;
			result.push(OTHER);
			continue;
		}

		const definitionMatch = DEFINITION_REGEX.exec(lineText);
		const nextLine = i < lines.length - 1 ? lines[i + 1] : '';
		const isNextLineDefinition = DEFINITION_REGEX.test(nextLine.trim());

		if (trimmedLineText === '') {
			lastLineWasTerm = false;
			lastLineWasDefinition = false;
			result.push(OTHER);
		} else if (definitionMatch && (lastLineWasTerm || lastLineWasDefinition)) {
			const [, indent, marker] = definitionMatch;
			result.push({ kind: 'definition', indent, marker });
			lastLineWasDefinition = true;
			lastLineWasTerm = false;
		} else if (isNextLineDefinition && !definitionMatch && !isNotTermSource(trimmedLineText)) {
			result.push(TERM);
			lastLineWasTerm = true;
			lastLineWasDefinition = false;
		} else {
			result.push(OTHER);
			lastLineWasTerm = false;
			lastLineWasDefinition = false;
		}
	}

	return result;
}
