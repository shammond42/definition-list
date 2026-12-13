import { describe, expect, it } from 'vitest';
import { processDefinitionLists } from '../src/reading/processor';
import { section } from './helpers';

function render(html: string): string {
	const container = section(html);
	processDefinitionLists(container);
	return container.innerHTML;
}

describe('processDefinitionLists: definition lists', () => {
	it('renders a term and a definition', () => {
		expect(render('<p dir="auto">Term<br>\n: Definition</p>')).toMatchInlineSnapshot(`"<p dir="auto"><dl><dt>Term</dt><dd>Definition</dd></dl></p>"`);
	});

	it('accepts a tilde as the definition marker', () => {
		expect(render('<p>Term<br>\n~ Definition</p>')).toMatchInlineSnapshot(`"<p><dl><dt>Term</dt><dd>Definition</dd></dl></p>"`);
	});

	it('renders several definitions for one term', () => {
		expect(render('<p>Term<br>\n: One<br>\n: Two<br>\n: Three</p>')).toMatchInlineSnapshot(`"<p><dl><dt>Term</dt><dd>One</dd><dd>Two</dd><dd>Three</dd></dl></p>"`);
	});

	it('keeps inline formatting in terms and definitions', () => {
		expect(render(
			'<p><em>Italic Term</em><br>\n: with <em>italic</em>, <strong>bold</strong>, ' +
			'<mark>highlight</mark> and <a href="https://example.com">link</a></p>'
		)).toMatchInlineSnapshot(`"<p><dl><dt><em>Italic Term</em></dt><dd>with <em>italic</em>, <strong>bold</strong>, <mark>highlight</mark> and <a href="https://example.com">link</a></dd></dl></p>"`);
	});

	it('renders a linked term', () => {
		expect(render(
			'<p><a href="https://example.com">A linked term</a><br>\n: Its definition.</p>'
		)).toMatchInlineSnapshot(`"<p><dl><dt><a href="https://example.com">A linked term</a></dt><dd>Its definition.</dd></dl></p>"`);
	});

	it('uses only the line directly above the definition as the term', () => {
		expect(render(
			'<p>multiple terms<br>\nare not supported<br>\n: definition</p>'
		)).toMatchInlineSnapshot(`"<p>multiple terms<br><dl><dt>are not supported</dt><dd>definition</dd></dl></p>"`);
	});

	it('does not repeat the term when one paragraph holds two groups (issue #6)', () => {
		expect(render(
			'<p>First<br>\n: One<br>\nSecond<br>\n: Two</p>'
		)).toMatchInlineSnapshot(`"<p><dl><dt>First</dt><dd>One</dd></dl><dl><dt>Second</dt><dd>Two</dd></dl></p>"`);
	});

	it('renders definition lists inside blockquotes', () => {
		expect(render(
			'<blockquote><p>nested<br>\n: definition</p></blockquote>'
		)).toMatchInlineSnapshot(`"<blockquote><p><dl><dt>nested</dt><dd>definition</dd></dl></p></blockquote>"`);
	});

	it('handles each paragraph of a section separately', () => {
		expect(render(
			'<p>First<br>\n: One</p><p>Second<br>\n: Two</p>'
		)).toMatchInlineSnapshot(`"<p><dl><dt>First</dt><dd>One</dd></dl></p><p><dl><dt>Second</dt><dd>Two</dd></dl></p>"`);
	});
});

describe('processDefinitionLists: lines that are not terms', () => {
	it('does not use an image as a term', () => {
		expect(render(
			'<p><img src="https://example.com/a.png" alt="test"><br>\n: not a definition</p>'
		)).toMatchInlineSnapshot(`"<p><img src="https://example.com/a.png" alt="test"><br>: not a definition<br></p>"`);
	});

	it('does not use a line holding a footnote back-reference as a term', () => {
		expect(render(
			'<p>A footnote <a href="#fnref-1" class="footnote-backref footnote-link">↩︎</a><br>\n' +
			': not a definition</p>'
		)).toMatchInlineSnapshot(`"<p>A footnote <a href="#fnref-1" class="footnote-backref footnote-link">↩︎</a><br>: not a definition<br></p>"`);
	});

	it('does not use a line starting with a block id caret as a term', () => {
		expect(render('<p>^block-id<br>\n: not a definition</p>')).toMatchInlineSnapshot(`"<p>^block-id<br>: not a definition<br></p>"`);
	});

	it('leaves a definition marker with no term above it as text', () => {
		expect(render('<p>: not a definition</p>')).toMatchInlineSnapshot(`"<p>: not a definition<br></p>"`);
	});
});

// Each of these describes the behaviour an open issue asks for. They fail
// against the current renderer and are expected to pass after its rewrite.
describe('processDefinitionLists: open issues', () => {
	it.fails('leaves a paragraph without a definition list untouched', () => {
		const html = '<p dir="auto">Just a paragraph<br>\nwith two lines.</p>';
		expect(render(html)).toBe(html);
	});

	it.fails('leaves an empty paragraph empty (issue #16)', () => {
		const html = '<p dir="auto"></p>';
		expect(render(html)).toBe(html);
	});

	it.fails('leaves Dataview inline fields untouched (issue #9)', () => {
		const html =
			'<p dir="auto"><span class="dataview inline-field">' +
			'<span class="dataview inline-field-key">Key</span>' +
			'<span class="dataview inline-field-value">1</span></span></p>';
		expect(render(html)).toBe(html);
	});

	it.fails('keeps the original nodes of an untouched paragraph (issue #8)', () => {
		const container = section('<p>Inline math <span class="math math-inline"></span> here.</p>');
		const math = container.querySelector('.math');
		processDefinitionLists(container);
		expect(container.querySelector('.math')).toBe(math);
	});

	it.fails('keeps the original nodes inside a definition (issue #8)', () => {
		const container = section(
			'<p>Term<br>\n: Defined as <span class="math math-inline"></span></p>'
		);
		const math = container.querySelector('.math');
		processDefinitionLists(container);
		expect(container.querySelector('dd .math')).toBe(math);
	});

	it.fails('renders a definition list with strict line breaks on (issue #3)', () => {
		const container = section('<p dir="auto">Term\n: Definition</p>');
		processDefinitionLists(container);
		expect(container.querySelector('dt')?.textContent).toBe('Term');
		expect(container.querySelector('dd')?.textContent).toBe('Definition');
	});
});
