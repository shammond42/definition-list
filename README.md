# Definition List Plugin

This plugin adds HTML definition lists to Obsidian. It is in the very early stages of development, and quite a bit more is planned.

It supports both reading view and live preview/source mode.

## Credit

Special thanks to [@lucible](https://github.com/lucible) who, at this point, has contributed more to this project than I have. Thank you! Additionally, thanks go to the following contributors:

- @lfuhr

## Usage

While definition lists are not part of the standard markdown definition, a number of varients have introduced it. This plugin has adopted the markup standard as described in the [Extended Syntax](https://www.markdownguide.org/extended-syntax/). It also implements a few features from [Pandoc's definition list spec](https://pandoc.org/MANUAL.html#definition-lists), specifically the support for tilde as a definition marker and definition lines indented with two spaces.

```
First Term
: First definition.

Second Term
~ Second definition
~ Alternate second definition with _italics_ and [a link](https://example.com).

Third Term, with _Italics_ and ==Highlighting==
  : Third definition, indented
```

Definitions must directly follow their term. A definition separated from the term by a blank line is not part of the list; it renders as an ordinary paragraph in both reading view and live preview.

```
This is an example term
: this is the first definition

: this is not a definition.
```

### Lists Inside Definitions

A definition line whose text starts with a list marker (`-`, `*`, `+` or a number such as `1.`) becomes an item of a list inside the definition above it. Consecutive items share one list.

```
Recipe
: Steps to follow
: 1. Mix
: 2. Bake
: Notes
: - Serve warm
```

If the list comes straight after the term, it becomes the definition. Lists are one level deep; an item cannot hold another list.

In reading view this is a `<ul>` or `<ol>` inside the `<dd>`. In live preview the line gets the extra class `dl-dd-list`, and the marker is wrapped in `dl-list-bullet` or `dl-list-number`.

### Strict Line Breaks

Definition lists render the same whether Obsidian's **Strict line breaks** setting is on or off. Versions before 0.3.0 needed a `\` at the end of each line when the setting was on; that still works but is no longer necessary.

### Rendered HTML

In reading view, each group of terms and definitions becomes a standard HTML definition list. This markdown:

```
First Term
: This is the definition of the first term.
Second Term
: This is one definition of the second term.
: This is another definition of the second term.
```

is rendered as:

```html
<dl>
  <dt>First Term</dt>
  <dd>This is the definition of the first term.</dd>
  <dt>Second Term</dt>
  <dd>This is one definition of the second term.</dd>
  <dd>This is another definition of the second term.</dd>
</dl>
```

A few things to know:

- The `<dl>` takes the place of the paragraph. It is not wrapped in a `<p>`.
- Terms separated by a blank line are separate paragraphs in markdown, so each one gets its own `<dl>`.
- If a paragraph has other text before or after the list, that text stays in its own `<p>` before or after the `<dl>`.
- Paragraphs that contain no definition list are not changed at all.

Live preview does not create these elements. It adds classes to the editor lines instead: `dl-dt` on a term line, `dl-dd-reg` on a definition line and `dl-dd-indent` on an indented definition line.

### Unsupported Definition List Mark-up

- Multi-line terms
- Multi-line/paragraph definitions
- Definition lists nested inside definitions
- Lists more than one level deep inside definitions

## Styling

Because definition lists are not part of the standard Obsidian markup, they are not recognized by any of the available themes. This plugin adds a couple bits of simple styling, but you will likely have to use [CSS Snippits](https://help.obsidian.md/Extending+Obsidian/CSS+snippets) to style to match your themes. Target the `dl`, `dt` and `dd` elements for reading view, and the classes listed under [Rendered HTML](#rendered-html) for live preview.

**Upgrading from a version before 0.3.0:** the `<dl>` used to be placed inside a `<p>`. If your snippets use selectors such as `p dl` or `p > dl`, change them to target `dl` directly.

### Joining Lists Separated by Blank Lines

Terms separated by a blank line each get their own `<dl>`, with paragraph spacing between them. Obsidian renders every paragraph of a note separately, so the plugin cannot merge them into one list. This snippet closes the gap in reading view, so a run of lists reads as one:

```css
.el-p:has(> dl:only-child) + .el-p > dl:only-child {
  margin-block-start: 0;
}

.el-p:has(> dl:only-child):has(+ .el-p > dl:only-child) > dl {
  margin-block-end: 0;
}
```

To lay terms and definitions out side by side, add a grid with a fixed width for the term column. Because the width is fixed, the columns line up across separate lists:

```css
.markdown-rendered dl {
  display: grid;
  grid-template-columns: 9em 1fr;
  column-gap: 1em;
}

.markdown-rendered dl > dt {
  grid-column: 1;
  padding-block: 0;
}

.markdown-rendered dl > dd {
  grid-column: 2;
  margin: 0;
  padding: 0;
}
```

A term column that sizes itself to the longest term across several lists is not possible, because each list is its own grid. Put the terms on consecutive lines, without blank lines between them, if you need a single `<dl>`.

If you come up with some CSS that matches a popular theme please share it by creating a [Github Issue](https://github.com/shammond42/definition-list/issues) on this project. I would like to build a collection of CSS samples others can use.

## Future Work

1. Build a collection of sample CSS snippits
1. Settings to account for common alternatives
    - dt's and dd's inline vs separate lines

## Building from Source

Clone this repository inside the Obsidian Vault:

```
$ cd .obsidian/plugins/
$ git clone https://github.com/shammond42/definition-list
```

Resolve the plugin dependencies and build it:

```
$ cd definition-list
$ npm i
$ npm run build
```

Restart Obsidian and enable the plugin from *Community Plugins* in Settings.

If you wish to make changes to the plugin, run `npm run dev`
instead of `npm run build`. It builds into `test-vault`, a small vault in this
repository with sample notes, which you can open in Obsidian to try your changes.

### Tests and Linting

The development tools need Node.js 20.19+, 22.13+ or 24+.

```
$ npm test
$ npm run lint
```

`npm test` runs the unit tests for the live preview and reading view logic.
`npm run lint` checks the code against the rules Obsidian uses when it reviews
community plugins.

## Contributing

Contributions are more than welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to set up, test and submit a change.
