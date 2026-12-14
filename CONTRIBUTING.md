# Contributing

Contributions are more than welcome: bug reports, fixes, documentation and CSS snippets for popular themes.

## Reporting a problem

Open a [GitHub issue](https://github.com/shammond42/definition-list/issues). It helps a lot if you include:

- the markdown that goes wrong, in a code block
- what you expected and what you got (a screenshot is fine)
- whether it happens in reading view, live preview or both
- your Obsidian version and whether **Strict line breaks** is on

## Making a change

1. Fork this repository and clone your fork.
2. Install the dependencies with `npm install`. The development tools need Node.js 20.19+, 22.13+ or 24+.
3. Create a feature branch for the change.
4. Run `npm run dev`. It builds into `test-vault`, a small vault in this repository with sample notes. Open that folder as a vault in Obsidian to try your change; the Hot Reload plugin in the vault reloads the plugin when the build changes.
5. Add or update tests in `tests/` for the behaviour you changed.
6. Before you commit, make sure these all pass:

   ```
   $ npm test
   $ npm run lint
   $ npm run build
   ```

7. Commit, push to your fork and open a pull request. Say which issue it addresses, if any.

## How the code is organised

- `main.ts` registers the two parts of the plugin with Obsidian.
- `src/syntax.ts` holds the patterns shared by both parts.
- `src/editor/` is live preview: `classify.ts` decides which source lines are terms and definitions, and `extension.ts` turns that into editor decorations.
- `src/reading/` is reading view: `lines.ts` splits a rendered paragraph into lines, and `processor.ts` builds the `<dl>`.

`npm run lint` uses the rules Obsidian applies when it reviews community plugins, so a clean lint run keeps the plugin's review scorecard clean.

## Releasing (maintainers)

1. Run `npm version <new version>`. This updates `manifest.json`, `package.json` and `versions.json`, commits and tags.
2. Push the commit and the tag. The release workflow builds the plugin, attests the files and creates a draft release named after the version.
3. Add release notes to the draft on GitHub and publish it.
