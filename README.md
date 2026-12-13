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
- Ordered & unordered lists nested inside definitions

## Styling

Because definition lists are not part of the standard Obsidian markup, they are not recognized by any of the available themes. This plugin adds a couple bits of simple styling, but you will likely have to use [CSS Snippits](https://help.obsidian.md/Extending+Obsidian/CSS+snippets) to style to match your themes. Target the `dl`, `dt` and `dd` elements for reading view, and the classes listed under [Rendered HTML](#rendered-html) for live preview.

**Upgrading from a version before 0.3.0:** the `<dl>` used to be placed inside a `<p>`. If your snippets use selectors such as `p dl` or `p > dl`, change them to target `dl` directly.

If you come up with some CSS that matches a popular theme please share it by creating a [Github Issue](https://github.com/shammond42/definition-list/issues) on this project. I would like to build a collection of CSS samples others can use.

## Future Work

1. Build a collection of sample CSS snippits
1. Settings to account for common alternatives
    - dt's and dd's inline vs separate lines
1. Use eslint and improve code quality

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

Contributions are more than welome. If you wish to do so, please follow these instructions.

1. Fork this repository and follow the steps from the previous section using the forked repository instead
2. Create a feature branch for the changes
3. Commit the changes and push them to the forked repository
4. Submit a pull request
