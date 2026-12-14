import { DEFINITION_WITH_CONTENT_REGEX, isNotTermSource, matchListMarker } from '../syntax';
import { Line, Piece, lineText, pieceToNode, splitIntoLines } from './lines';

const FOOTNOTE_BACKREF_SELECTOR = '.footnote-backref';
const EMBED_SELECTOR = 'img, .internal-embed';
const LEADING_MARKER_REGEX = /^\s*[:~]\s+/;

type LineKind = 'term' | 'definition' | 'other';

function isDefinition(line: Line): boolean {
	return DEFINITION_WITH_CONTENT_REGEX.test(lineText(line).trim());
}

function startsWithEmbed(line: Line): boolean {
	const first = line.pieces.find(piece => piece.text === undefined || piece.text.trim() !== '');
	return first !== undefined
		&& first.text === undefined
		&& first.node.nodeType === first.node.ELEMENT_NODE
		&& (first.node as Element).matches(EMBED_SELECTOR);
}

function canBeTerm(line: Line): boolean {
	const text = lineText(line).trim();
	return text !== ''
		&& !isDefinition(line)
		&& !isNotTermSource(text)
		&& !startsWithEmbed(line);
}

function classify(lines: Line[]): LineKind[] {
	const kinds: LineKind[] = [];
	let previous: LineKind = 'other';

	lines.forEach((line, index) => {
		const next = lines[index + 1];
		let kind: LineKind = 'other';

		if (isDefinition(line) && previous !== 'other') {
			kind = 'definition';
		} else if (next !== undefined && isDefinition(next) && canBeTerm(line)) {
			kind = 'term';
		}

		kinds.push(kind);
		previous = kind;
	});

	return kinds;
}

/** Removes whitespace from the outer edges of a line and, if asked, its marker. */
function contentPieces(line: Line, stripMarker: boolean): Piece[] {
	const pieces = line.pieces.map(piece => ({ ...piece }));

	const first = pieces[0];
	if (first?.text !== undefined) {
		first.text = stripMarker
			? first.text.replace(LEADING_MARKER_REGEX, '')
			: first.text.trimStart();
	}

	const last = pieces[pieces.length - 1];
	if (last?.text !== undefined) {
		last.text = last.text.trimEnd();
	}

	return pieces.filter(piece => piece.text !== '');
}

function isBlank(line: Line): boolean {
	return lineText(line).trim() === '';
}

function buildParagraph(template: HTMLElement, lines: Line[]): HTMLElement | null {
	while (lines.length > 0 && isBlank(lines[0])) {
		lines = lines.slice(1);
	}
	while (lines.length > 0 && isBlank(lines[lines.length - 1])) {
		lines = lines.slice(0, -1);
	}
	if (lines.length === 0) {
		return null;
	}

	const paragraph = template.cloneNode(false) as HTMLElement;
	lines.forEach((line, index) => {
		paragraph.append(...line.pieces.map(pieceToNode));
		if (index < lines.length - 1) {
			paragraph.append(...line.breakAfter.map(pieceToNode));
		}
	});
	return paragraph;
}

function processParagraph(paragraph: HTMLElement): void {
	// Footnote text is left alone.
	if (paragraph.querySelector(FOOTNOTE_BACKREF_SELECTOR)) {
		return;
	}

	const lines = splitIntoLines(paragraph);
	const kinds = classify(lines);
	if (!kinds.includes('definition')) {
		return;
	}

	const doc = paragraph.ownerDocument;
	const output: HTMLElement[] = [];
	let plainLines: Line[] = [];
	let list: HTMLElement | null = null;
	// The definition that list items attach to, and the list they are added to.
	let definition: HTMLElement | null = null;
	let nestedList: HTMLElement | null = null;

	const flushPlainLines = () => {
		const plain = buildParagraph(paragraph, plainLines);
		if (plain) {
			output.push(plain);
		}
		plainLines = [];
	};

	lines.forEach((line, index) => {
		const kind = kinds[index];

		if (kind === 'other') {
			plainLines.push(line);
			list = null;
			definition = null;
			nestedList = null;
			return;
		}

		if (!list) {
			flushPlainLines();
			list = doc.createElement('dl');
			output.push(list);
		}

		if (kind === 'term') {
			const term = doc.createElement('dt');
			term.append(...contentPieces(line, false).map(pieceToNode));
			list.append(term);
			definition = null;
			nestedList = null;
			return;
		}

		const pieces = contentPieces(line, true);
		const listMarker = pieces[0]?.text !== undefined ? matchListMarker(pieces[0].text) : null;

		if (!listMarker) {
			definition = doc.createElement('dd');
			definition.append(...pieces.map(pieceToNode));
			list.append(definition);
			nestedList = null;
			return;
		}

		// A definition such as ": - item" is an item of a list inside the definition above it.
		if (!definition) {
			definition = doc.createElement('dd');
			list.append(definition);
		}

		const listTag = listMarker.ordered ? 'OL' : 'UL';
		if (nestedList?.tagName !== listTag) {
			nestedList = doc.createElement(listTag);
			if (listMarker.ordered && listMarker.start !== 1) {
				nestedList.setAttribute('start', String(listMarker.start));
			}
			definition.append(nestedList);
		}

		pieces[0].text = pieces[0].text!.slice(listMarker.length);
		const listItem = doc.createElement('li');
		listItem.append(...pieces.filter(piece => piece.text !== '').map(pieceToNode));
		nestedList.append(listItem);
	});
	flushPlainLines();

	paragraph.replaceWith(...output);
}

/**
 * Turns definition list markup inside rendered paragraphs into <dl> elements.
 * Paragraphs that hold no definition list are not modified in any way.
 */
export function processDefinitionLists(element: HTMLElement): void {
	element.querySelectorAll('p').forEach(processParagraph);
}
