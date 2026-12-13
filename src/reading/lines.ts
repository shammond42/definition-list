/** A child node of a paragraph, or a slice of one of its text nodes. */
export interface Piece {
	node: ChildNode;
	/** Set for text nodes only: the part of the text this piece covers. */
	text?: string;
}

/** One visual line of a rendered paragraph. */
export interface Line {
	pieces: Piece[];
	/** The line break that ends this line; empty for the last line. */
	breakAfter: Piece[];
}

/** Stands in for an inline element when a line is read as plain text. */
export const ELEMENT_PLACEHOLDER = '￼';

function isLineBreak(node: ChildNode): boolean {
	return node.nodeName === 'BR';
}

/**
 * Splits the content of a rendered paragraph into lines without changing it.
 *
 * Obsidian renders a single newline as `<br>` followed by a newline, or, with
 * "Strict line breaks" on, as a bare newline in the text. Both end a line.
 */
export function splitIntoLines(paragraph: HTMLElement): Line[] {
	const lines: Line[] = [];
	let current: Line = { pieces: [], breakAfter: [] };
	let afterLineBreakElement = false;

	const endLine = (breakPiece: Piece) => {
		current.breakAfter.push(breakPiece);
		lines.push(current);
		current = { pieces: [], breakAfter: [] };
	};

	paragraph.childNodes.forEach((node) => {
		if (isLineBreak(node)) {
			endLine({ node });
			afterLineBreakElement = true;
			return;
		}

		if (node.nodeType !== node.TEXT_NODE) {
			current.pieces.push({ node });
			afterLineBreakElement = false;
			return;
		}

		let text = node.nodeValue ?? '';

		// The newline straight after a <br> belongs to that line break.
		if (afterLineBreakElement && text.startsWith('\n')) {
			lines[lines.length - 1].breakAfter.push({ node, text: '\n' });
			text = text.slice(1);
		}
		afterLineBreakElement = false;

		const parts = text.split('\n');
		parts.forEach((part, index) => {
			if (part !== '') {
				current.pieces.push({ node, text: part });
			}
			if (index < parts.length - 1) {
				endLine({ node, text: '\n' });
			}
		});
	});

	lines.push(current);
	return lines;
}

/** The line as plain text, with each inline element shown as a placeholder. */
export function lineText(line: Line): string {
	return line.pieces
		.map(piece => piece.text ?? ELEMENT_PLACEHOLDER)
		.join('');
}

/** Returns the DOM node for a piece: the original element, or new text. */
export function pieceToNode(piece: Piece): Node {
	if (piece.text === undefined) {
		return piece.node;
	}
	return piece.node.ownerDocument!.createTextNode(piece.text);
}
