import { describe, expect, it } from 'vitest';
import { processDefinitionLists } from '../src/reading/processor';
import { section } from './helpers';

function render(html: string): string {
	const container = section(html);
	processDefinitionLists(container);
	return container.innerHTML;
}

describe('processDefinitionLists: definition lists', () => {
	it('replaces the paragraph with a definition list', () => {
		expect(render('<p dir="auto">Term<br>\n: Definition</p>'))
			.toBe('<dl><dt>Term</dt><dd>Definition</dd></dl>');
	});

	it('accepts a tilde as the definition marker', () => {
		expect(render('<p>Term<br>\n~ Definition</p>'))
			.toBe('<dl><dt>Term</dt><dd>Definition</dd></dl>');
	});

	it('accepts indented definitions', () => {
		expect(render('<p>Term<br>\n  : One<br>\n  ~ Two</p>'))
			.toBe('<dl><dt>Term</dt><dd>One</dd><dd>Two</dd></dl>');
	});

	it('renders several definitions for one term', () => {
		expect(render('<p>Term<br>\n: One<br>\n: Two<br>\n: Three</p>'))
			.toBe('<dl><dt>Term</dt><dd>One</dd><dd>Two</dd><dd>Three</dd></dl>');
	});

	it('keeps inline formatting in terms and definitions', () => {
		expect(render(
			'<p><em>Italic Term</em><br>\n: with <em>italic</em>, <strong>bold</strong>, ' +
			'<mark>highlight</mark> and <a href="https://example.com">link</a></p>'
		)).toBe(
			'<dl><dt><em>Italic Term</em></dt><dd>with <em>italic</em>, <strong>bold</strong>, ' +
			'<mark>highlight</mark> and <a href="https://example.com">link</a></dd></dl>'
		);
	});

	it('renders a definition that starts with formatting', () => {
		expect(render('<p>Term<br>\n: <code>code</code> first</p>'))
			.toBe('<dl><dt>Term</dt><dd><code>code</code> first</dd></dl>');
	});

	it('renders a linked term', () => {
		expect(render(
			'<p><a href="https://example.com">A linked term</a><br>\n: Its definition.</p>'
		)).toBe(
			'<dl><dt><a href="https://example.com">A linked term</a></dt><dd>Its definition.</dd></dl>'
		);
	});

	it('puts consecutive groups of one paragraph into one list', () => {
		expect(render('<p>First<br>\n: One<br>\nSecond<br>\n: Two<br>\n: Three</p>')).toBe(
			'<dl><dt>First</dt><dd>One</dd><dt>Second</dt><dd>Two</dd><dd>Three</dd></dl>'
		);
	});

	it('does not repeat the term (issue #6)', () => {
		const container = section('<p>First<br>\n: One<br>\nSecond<br>\n: Two</p>');
		processDefinitionLists(container);
		expect(container.textContent).toBe('FirstOneSecondTwo');
	});

	it('renders definition lists inside blockquotes', () => {
		expect(render('<blockquote><p>nested<br>\n: definition</p></blockquote>'))
			.toBe('<blockquote><dl><dt>nested</dt><dd>definition</dd></dl></blockquote>');
	});

	it('handles each paragraph of a section separately', () => {
		expect(render('<p>First<br>\n: One</p><p>Plain</p><p>Second<br>\n: Two</p>')).toBe(
			'<dl><dt>First</dt><dd>One</dd></dl><p>Plain</p><dl><dt>Second</dt><dd>Two</dd></dl>'
		);
	});
});

describe('processDefinitionLists: paragraphs with other text', () => {
	it('uses only the line directly above the definition as the term', () => {
		expect(render('<p dir="auto">multiple terms<br>\nare not supported<br>\n: definition</p>')).toBe(
			'<p dir="auto">multiple terms</p><dl><dt>are not supported</dt><dd>definition</dd></dl>'
		);
	});

	it('keeps line breaks in the text before the list', () => {
		expect(render('<p>one<br>\ntwo<br>\nTerm<br>\n: definition</p>')).toBe(
			'<p>one<br>\ntwo</p><dl><dt>Term</dt><dd>definition</dd></dl>'
		);
	});

	it('moves text after the list into its own paragraph', () => {
		expect(render('<p dir="auto">Term<br>\n: definition<br>\nafter<br>\nmore</p>')).toBe(
			'<dl><dt>Term</dt><dd>definition</dd></dl><p dir="auto">after<br>\nmore</p>'
		);
	});

	it('starts a new list after text that separates two groups', () => {
		expect(render('<p>A<br>\n: one<br>\nbetween<br>\nplain<br>\nB<br>\n: two</p>')).toBe(
			'<dl><dt>A</dt><dd>one</dd></dl><p>between<br>\nplain</p><dl><dt>B</dt><dd>two</dd></dl>'
		);
	});
});

describe('processDefinitionLists: lines that are not terms', () => {
	it.each([
		['an image', '<p><img src="https://example.com/a.png" alt="test"><br>\n: not a definition</p>'],
		['an embed', '<p><span class="internal-embed" src="note"></span><br>\n: not a definition</p>'],
		['a block id caret', '<p>^block-id<br>\n: not a definition</p>'],
		['a footnote marker', '<p>[^1] text<br>\n: not a definition</p>'],
		['a table pipe', '<p>| a | b |<br>\n: not a definition</p>'],
		['a heading marker', '<p># heading<br>\n: not a definition</p>'],
		['a marker with nothing above it', '<p>: not a definition</p>'],
		['two markers with nothing above them', '<p>: not a definition<br>\n: nor this</p>'],
		['a marker without a following space', '<p>Term<br>\n:not a definition</p>'],
		['a marker with nothing after it', '<p>Term<br>\n: </p>'],
	])('leaves %s alone', (_name, html) => {
		expect(render(html)).toBe(html);
	});

	it('leaves footnote text alone', () => {
		const html =
			'<li><p>this is a footnote<br>\n: not a definition ' +
			'<a href="#fnref-1" class="footnote-backref footnote-link">↩︎</a></p></li>';
		expect(render(html)).toBe(html);
	});
});

describe('processDefinitionLists: paragraphs without a definition list', () => {
	it('leaves a paragraph untouched', () => {
		const html = '<p dir="auto">Just a paragraph<br>\nwith two lines.</p>';
		expect(render(html)).toBe(html);
	});

	it('leaves an empty paragraph empty (issue #16)', () => {
		const html = '<p dir="auto"></p>';
		expect(render(html)).toBe(html);
	});

	it('leaves Dataview inline fields untouched (issue #9)', () => {
		const html =
			'<p dir="auto"><span class="dataview inline-field">' +
			'<span class="dataview inline-field-key">Key</span>' +
			'<span class="dataview inline-field-value">1</span></span></p>';
		expect(render(html)).toBe(html);
	});

	it('keeps every original node (issue #8)', () => {
		const container = section('<p>Inline math <span class="math math-inline"></span> here.</p>');
		const paragraph = container.firstChild;
		const children = Array.from(paragraph!.childNodes);
		processDefinitionLists(container);
		expect(container.firstChild).toBe(paragraph);
		expect(Array.from(paragraph!.childNodes)).toEqual(children);
		children.forEach((child, index) => expect(paragraph!.childNodes[index]).toBe(child));
	});
});

describe('processDefinitionLists: content rendered by others', () => {
	it('moves the original elements into the list (issue #8)', () => {
		const container = section(
			'<p><span class="math math-inline" id="a"></span><br>\n' +
			': Defined as <span class="math math-inline" id="b"></span></p>'
		);
		const termMath = container.querySelector('#a');
		const definitionMath = container.querySelector('#b');
		processDefinitionLists(container);
		expect(container.querySelector('dt #a')).toBe(termMath);
		expect(container.querySelector('dd #b')).toBe(definitionMath);
	});

	it('keeps the original elements in text around the list', () => {
		const container = section(
			'<p><span class="dataview inline-field"></span><br>\nTerm<br>\n: Definition</p>'
		);
		const field = container.querySelector('.inline-field');
		processDefinitionLists(container);
		expect(container.querySelector('p > .inline-field')).toBe(field);
	});
});

describe('processDefinitionLists: strict line breaks (issue #3)', () => {
	it('renders a definition list from newline-separated lines', () => {
		expect(render('<p dir="auto">Term\n: Definition</p>'))
			.toBe('<dl><dt>Term</dt><dd>Definition</dd></dl>');
	});

	it('renders several definitions and groups', () => {
		expect(render('<p>First\n: One\n: Two\nSecond\n~ Three</p>')).toBe(
			'<dl><dt>First</dt><dd>One</dd><dd>Two</dd><dt>Second</dt><dd>Three</dd></dl>'
		);
	});

	it('keeps formatting that spans the start of a line', () => {
		expect(render('<p><strong>Term</strong>\n: with <em>emphasis</em></p>'))
			.toBe('<dl><dt><strong>Term</strong></dt><dd>with <em>emphasis</em></dd></dl>');
	});

	it('keeps the text around the list', () => {
		expect(render('<p>before\nTerm\n: Definition\nafter</p>')).toBe(
			'<p>before</p><dl><dt>Term</dt><dd>Definition</dd></dl><p>after</p>'
		);
	});

	it('still works with the backslash workaround from earlier versions', () => {
		expect(render('<p>Term<br>\n: Definition</p>'))
			.toBe('<dl><dt>Term</dt><dd>Definition</dd></dl>');
	});

	it('leaves a paragraph without a definition list untouched', () => {
		const html = '<p>one\ntwo\nthree</p>';
		expect(render(html)).toBe(html);
	});
});

describe('processDefinitionLists: lists inside definitions (issue #5)', () => {
	it('adds a bullet list to the definition above it', () => {
		expect(render('<p>Item<br>\n: Definition<br>\n: - bullet point</p>')).toBe(
			'<dl><dt>Item</dt><dd>Definition<ul><li>bullet point</li></ul></dd></dl>'
		);
	});

	it('puts consecutive items into one list', () => {
		expect(render('<p>Item<br>\n: Definition<br>\n: - one<br>\n: - two<br>\n: - three</p>')).toBe(
			'<dl><dt>Item</dt><dd>Definition<ul><li>one</li><li>two</li><li>three</li></ul></dd></dl>'
		);
	});

	it('accepts asterisk and plus markers', () => {
		expect(render('<p>Item<br>\n: * one<br>\n: + two</p>')).toBe(
			'<dl><dt>Item</dt><dd><ul><li>one</li><li>two</li></ul></dd></dl>'
		);
	});

	it('creates a definition for a list that directly follows the term', () => {
		expect(render('<p>Item<br>\n: - one<br>\n: - two</p>')).toBe(
			'<dl><dt>Item</dt><dd><ul><li>one</li><li>two</li></ul></dd></dl>'
		);
	});

	it('renders numbered items as an ordered list', () => {
		expect(render('<p>Item<br>\n: Steps<br>\n: 1. first<br>\n: 2. second</p>')).toBe(
			'<dl><dt>Item</dt><dd>Steps<ol><li>first</li><li>second</li></ol></dd></dl>'
		);
	});

	it('keeps the starting number of an ordered list', () => {
		expect(render('<p>Item<br>\n: 3. third<br>\n: 4. fourth</p>')).toBe(
			'<dl><dt>Item</dt><dd><ol start="3"><li>third</li><li>fourth</li></ol></dd></dl>'
		);
	});

	it('starts a new list when the list type changes', () => {
		expect(render('<p>Item<br>\n: - bullet<br>\n: 1. number</p>')).toBe(
			'<dl><dt>Item</dt><dd><ul><li>bullet</li></ul><ol><li>number</li></ol></dd></dl>'
		);
	});

	it('attaches a list to the nearest definition above it', () => {
		expect(render('<p>Item<br>\n: First<br>\n: - a<br>\n: Second<br>\n: - b</p>')).toBe(
			'<dl><dt>Item</dt><dd>First<ul><li>a</li></ul></dd><dd>Second<ul><li>b</li></ul></dd></dl>'
		);
	});

	it('does not carry a list over to the next term', () => {
		expect(render('<p>A<br>\n: one<br>\n: - x<br>\nB<br>\n: - y</p>')).toBe(
			'<dl><dt>A</dt><dd>one<ul><li>x</li></ul></dd><dt>B</dt><dd><ul><li>y</li></ul></dd></dl>'
		);
	});

	it('keeps formatting inside list items', () => {
		expect(render('<p>Item<br>\n: - with <strong>bold</strong> text</p>')).toBe(
			'<dl><dt>Item</dt><dd><ul><li>with <strong>bold</strong> text</li></ul></dd></dl>'
		);
	});

	it('works with strict line breaks on', () => {
		expect(render('<p>Item\n: Definition\n: - one\n: - two</p>')).toBe(
			'<dl><dt>Item</dt><dd>Definition<ul><li>one</li><li>two</li></ul></dd></dl>'
		);
	});

	it.each([
		['a dash without a space', '<p>Item<br>\n: -5 degrees</p>', '<dl><dt>Item</dt><dd>-5 degrees</dd></dl>'],
		['a lone dash', '<p>Item<br>\n: -</p>', '<dl><dt>Item</dt><dd>-</dd></dl>'],
		['a number without a full stop', '<p>Item<br>\n: 1 thing</p>', '<dl><dt>Item</dt><dd>1 thing</dd></dl>'],
		['a year', '<p>Item<br>\n: 1986 was good</p>', '<dl><dt>Item</dt><dd>1986 was good</dd></dl>'],
	])('treats %s as ordinary definition text', (_name, html, expected) => {
		expect(render(html)).toBe(expected);
	});
});
