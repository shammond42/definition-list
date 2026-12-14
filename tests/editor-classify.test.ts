import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classifyLines } from '../src/editor/classify';

function kinds(markdown: string): string[] {
	return classifyLines(markdown.split('\n')).map(line => line.kind);
}

describe('classifyLines', () => {
	it('recognises a term followed by a definition', () => {
		expect(kinds('Term\n: Definition')).toEqual(['term', 'definition']);
	});

	it('accepts a tilde as the definition marker', () => {
		expect(kinds('Term\n~ Definition')).toEqual(['term', 'definition']);
	});

	it('reports the indent and marker of a definition', () => {
		expect(classifyLines(['Term', '  ~ Definition'])[1]).toEqual({
			kind: 'definition',
			indent: '  ',
			marker: '~',
		});
	});

	it('allows several definitions for one term', () => {
		expect(kinds('Term\n: One\n: Two\n: Three')).toEqual([
			'term', 'definition', 'definition', 'definition',
		]);
	});

	it('uses only the line directly above the definition as the term', () => {
		expect(kinds('multiple terms\nare not supported\n: definition')).toEqual([
			'other', 'term', 'definition',
		]);
	});

	it('does not continue a definition list across a blank line', () => {
		expect(kinds('Term\n: One\n\n: Two')).toEqual([
			'term', 'definition', 'other', 'other',
		]);
	});

	it('requires whitespace after the marker', () => {
		expect(kinds('Term\n:Definition')).toEqual(['other', 'other']);
	});

	it('does not use a definition line with no term above it as a term', () => {
		expect(kinds(': One\n: Two')).toEqual(['other', 'other']);
	});

	it('leaves ordinary paragraphs alone', () => {
		expect(kinds('One line\nAnother line\n\nA third')).toEqual([
			'other', 'other', 'other', 'other',
		]);
	});

	it('ignores definition syntax inside a fenced code block', () => {
		expect(kinds('```\nTerm\n: definition\n```')).toEqual([
			'other', 'other', 'other', 'other',
		]);
	});

	it('recognises a definition list after a code block with a language (issue #2)', () => {
		expect(kinds('```js\nconst a = 1;\n```\n\nTerm\n: Definition')).toEqual([
			'other', 'other', 'other', 'other', 'term', 'definition',
		]);
	});

	it('recognises a definition list directly after a code block', () => {
		expect(kinds('```\ncode\n```\nTerm\n: Definition')).toEqual([
			'other', 'other', 'other', 'term', 'definition',
		]);
	});

	it.each([
		['heading', '### Heading'],
		['unordered list item', '- item'],
		['ordered list item', '0. item'],
		['image', '![alt|200](https://example.com/a.png)'],
		['horizontal rule (dashes)', '---'],
		['horizontal rule (asterisks)', '***'],
		['horizontal rule (underscores)', '___'],
		['footnote definition', '[^1]: a footnote'],
		['table row', '| a | b |'],
		['math block fence', '$$'],
		['block id', '^block-id'],
	])('does not treat a %s as a term', (_name, line) => {
		expect(kinds(`${line}\n: not a definition`)).toEqual(['other', 'other']);
	});

	it('treats blockquote lines as ordinary text', () => {
		expect(kinds('> nested\n> : definition')).toEqual(['other', 'other']);
	});

	it('reports the list marker of a definition that is a list item (issue #5)', () => {
		const lines = classifyLines(['Item', ': Definition', ': - bullet', '  : 12. numbered']);
		expect(lines[1]).toEqual({ kind: 'definition', indent: '', marker: ':' });
		expect(lines[2]).toEqual({
			kind: 'definition',
			indent: '',
			marker: ':',
			listMarker: { ordered: false, from: 2, to: 3 },
		});
		expect(lines[3]).toEqual({
			kind: 'definition',
			indent: '  ',
			marker: ':',
			listMarker: { ordered: true, from: 4, to: 7 },
		});
	});

	it('does not report a list marker without content after it', () => {
		expect(classifyLines(['Item', ': -5 degrees', ': -'])).toEqual([
			{ kind: 'term' },
			{ kind: 'definition', indent: '', marker: ':' },
			{ kind: 'definition', indent: '', marker: ':' },
		]);
	});

	it('classifies the sample note as recorded', () => {
		const sample = readFileSync('test-vault/MarkdownSample.md', 'utf8');
		const lines = sample.split('\n');
		const report = classifyLines(lines)
			.map((line, index) => `${line.kind.padEnd(10)} | ${lines[index].slice(0, 60)}`)
			.join('\n');
		expect(report).toMatchSnapshot();
	});
});
