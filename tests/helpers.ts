/**
 * Builds the container Obsidian hands to a post processor: a detached <div>
 * holding the rendered HTML of one section.
 *
 * The HTML in these tests is written by hand to match what Obsidian's reading
 * view produces. With "Strict line breaks" off, a single newline inside a
 * paragraph is rendered as `<br>` followed by a newline; with it on, the
 * newline is left as plain text.
 */
export function section(html: string): HTMLDivElement {
	const parsed = new DOMParser().parseFromString(html, 'text/html');
	const container = document.createElement('div');
	container.append(...Array.from(parsed.body.childNodes));
	return container;
}
