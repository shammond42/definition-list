import { DEFINITION_WITH_CONTENT_REGEX, isNotTermHtml } from '../syntax';

/** Turns definition list markup inside rendered paragraphs into <dl> elements. */
export function processDefinitionLists(element: HTMLElement): void {
	const paragraphs = element.querySelectorAll('p');

	paragraphs.forEach((paragraph) => {
		const lines = paragraph.innerHTML.split('<br>');
		let dl: HTMLDListElement | null = null;
		let currentTerm: string | null = null;
		const newContent: (HTMLElement | string)[] = [];
		let invalidateCurrentPair = false;

		for (let i = 0; i < lines.length; i++) {
			const line = lines[i].trim();
			const nextLine = i < lines.length - 1 ? lines[i + 1].trim() : '';
			const definitionMatch = line.match(DEFINITION_WITH_CONTENT_REGEX);
			const isNextLineDefinition = nextLine.match(DEFINITION_WITH_CONTENT_REGEX);

			if (definitionMatch && !invalidateCurrentPair) {
				if (definitionMatch[3].includes('class="footnote-backref footnote-link"')) {
					invalidateCurrentPair = true;
				}

				if (currentTerm && !invalidateCurrentPair) {
					if (!dl) {
						dl = document.createElement('dl');
						newContent.push(dl);
						const dt = document.createElement('dt');
						dt.innerHTML = currentTerm;
						dl.appendChild(dt);
					}
					const dd = document.createElement('dd');
					dd.innerHTML = definitionMatch[3];
					dl.appendChild(dd);
				} else {
					if (currentTerm) {
						newContent.push(currentTerm + '<br>');
					}
					newContent.push(line + '<br>');
					currentTerm = null;
					invalidateCurrentPair = false;
				}
			} else if (isNextLineDefinition && !isNotTermHtml(line) && !invalidateCurrentPair) {
				currentTerm = line;
				dl = null;
			} else {
				if (currentTerm) {
					newContent.push(currentTerm + '<br>');
					currentTerm = null;
				}
				newContent.push(line + '<br>');
				dl = null;
				invalidateCurrentPair = false;
			}
		}

		paragraph.innerHTML = '';
		newContent.forEach(content => {
			if (typeof content === 'string') {
				paragraph.innerHTML += content;
			} else {
				paragraph.appendChild(content);
			}
		});
	});
}
