import { EditorSelection, EditorState } from '@codemirror/state';
import { describe, expect, it } from 'vitest';
import { buildDefinitionDecorations } from '../src/editor/extension';

interface Found {
	from: number;
	to: number;
	class: string;
}

function decorate(doc: string, cursor = 0): Found[] {
	const state = EditorState.create({ doc, selection: EditorSelection.cursor(cursor) });
	const found: Found[] = [];
	const iter = buildDefinitionDecorations(state).iter();
	while (iter.value) {
		const spec = iter.value.spec as { attributes: { class: string } };
		found.push({ from: iter.from, to: iter.to, class: spec.attributes.class });
		iter.next();
	}
	return found;
}

describe('buildDefinitionDecorations', () => {
	it('adds nothing to a document without definition lists', () => {
		expect(decorate('Just a paragraph\n\nAnd another')).toEqual([]);
	});

	it('marks the term line, the definition line and hides the marker', () => {
		expect(decorate('Term\n: Definition')).toEqual([
			{ from: 0, to: 0, class: 'dl-dt' },
			{ from: 5, to: 5, class: 'dl-dd-reg' },
			{ from: 5, to: 7, class: 'dl-hidden-marker' },
		]);
	});

	it('uses the indented class and hides indent plus marker for indented definitions', () => {
		expect(decorate('Term\n  : Definition')).toEqual([
			{ from: 0, to: 0, class: 'dl-dt' },
			{ from: 5, to: 5, class: 'dl-dd-indent' },
			{ from: 5, to: 9, class: 'dl-hidden-marker' },
		]);
	});

	it('shows the marker while the cursor touches it', () => {
		const classes = decorate('Term\n: Definition', 6).map(d => d.class);
		expect(classes).toEqual(['dl-dt', 'dl-dd-reg', 'dl-marker']);
	});

	it('turns the dash of a list item definition into a bullet', () => {
		expect(decorate('Term\n: - item')).toEqual([
			{ from: 0, to: 0, class: 'dl-dt' },
			{ from: 5, to: 5, class: 'dl-dd-reg dl-dd-list' },
			{ from: 5, to: 7, class: 'dl-hidden-marker' },
			{ from: 7, to: 8, class: 'dl-list-bullet' },
		]);
	});

	it('shows the dash while the cursor touches it', () => {
		const classes = decorate('Term\n: - item', 8).map(d => d.class);
		expect(classes).toEqual(['dl-dt', 'dl-dd-reg dl-dd-list', 'dl-hidden-marker', 'dl-list-marker']);
	});

	it('styles the number of an ordered list item definition', () => {
		expect(decorate('Term\n  : 2. item')).toEqual([
			{ from: 0, to: 0, class: 'dl-dt' },
			{ from: 5, to: 5, class: 'dl-dd-indent dl-dd-list' },
			{ from: 5, to: 9, class: 'dl-hidden-marker' },
			{ from: 9, to: 11, class: 'dl-list-number' },
		]);
	});

	it('keeps the marker hidden while the cursor is elsewhere in the definition', () => {
		const classes = decorate('Term\n: Definition', 12).map(d => d.class);
		expect(classes).toEqual(['dl-dt', 'dl-dd-reg', 'dl-hidden-marker']);
	});
});
