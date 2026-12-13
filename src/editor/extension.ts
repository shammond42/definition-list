import { EditorView, ViewUpdate, ViewPlugin, DecorationSet, Decoration } from '@codemirror/view';
import { EditorState, RangeSetBuilder } from '@codemirror/state';
import { classifyLines } from './classify';

function isLivePreview(view: EditorView): boolean {
	const editorEl = view.dom.closest('.markdown-source-view');
	return editorEl?.classList.contains('is-live-preview') ?? false;
}

/** Builds the live preview decorations for every definition list in the document. */
export function buildDefinitionDecorations(state: EditorState): DecorationSet {
	const builder = new RangeSetBuilder<Decoration>();
	const doc = state.doc;
	const selection = state.selection;

	const lines: string[] = [];
	for (let i = 1; i <= doc.lines; i++) {
		lines.push(doc.line(i).text);
	}

	classifyLines(lines).forEach((classified, index) => {
		const line = doc.line(index + 1);

		if (classified.kind === 'definition') {
			const { indent, marker, listMarker } = classified;
			const isIndented = indent.length > 0;
			const lineClass = isIndented ? 'dl-dd-indent' : 'dl-dd-reg';

			builder.add(
				line.from,
				line.from,
				Decoration.line({
					attributes: { class: listMarker ? `${lineClass} dl-dd-list` : lineClass }
				})
			);

			const indentStartPos = line.from;
			const markerEndPos = indentStartPos + indent.length + marker.length + 1;

			const isCursorTouchingIndentOrMarker = selection.ranges.some(range =>
				range.from <= markerEndPos && range.to >= indentStartPos
			);

			builder.add(
				indentStartPos,
				markerEndPos,
				Decoration.mark({
					attributes: { class: isCursorTouchingIndentOrMarker ? 'dl-marker' : 'dl-hidden-marker' }
				})
			);

			if (listMarker) {
				const listMarkerFrom = line.from + listMarker.from;
				const listMarkerTo = line.from + listMarker.to;

				const isCursorTouchingListMarker = selection.ranges.some(range =>
					range.from <= listMarkerTo && range.to >= listMarkerFrom
				);

				let listMarkerClass = 'dl-list-number';
				if (!listMarker.ordered) {
					listMarkerClass = isCursorTouchingListMarker ? 'dl-list-marker' : 'dl-list-bullet';
				}

				builder.add(
					listMarkerFrom,
					listMarkerTo,
					Decoration.mark({ attributes: { class: listMarkerClass } })
				);
			}
		} else if (classified.kind === 'term') {
			builder.add(
				line.from,
				line.from,
				Decoration.line({
					attributes: { class: 'dl-dt' }
				})
			);
		}
	});

	return builder.finish();
}

export const definitionListExtension = ViewPlugin.fromClass(class {
	decorations: DecorationSet;

	constructor(view: EditorView) {
		this.decorations = this.buildDecorations(view);
	}

	update(update: ViewUpdate): void {
		if (update.docChanged || update.viewportChanged || update.selectionSet) {
			this.decorations = this.buildDecorations(update.view);
		}
	}

	buildDecorations(view: EditorView): DecorationSet {
		if (!isLivePreview(view)) {
			return Decoration.none;
		}
		return buildDefinitionDecorations(view.state);
	}
}, {
	decorations: v => v.decorations
});
