import { Plugin, MarkdownPostProcessor } from 'obsidian';
import { definitionListExtension } from './src/editor/extension';
import { processDefinitionLists } from './src/reading/processor';

// Run after other plugins' post processors (Dataview's inline fields use 100),
// so content they render inside a paragraph is moved into the list intact.
const POST_PROCESSOR_SORT_ORDER = 1000;

export default class DefinitionListPlugin extends Plugin {
	onload(): void {
		// Reading view, and anything else Obsidian renders as HTML
		this.registerMarkdownPostProcessor(this.definitionListPostProcessor, POST_PROCESSOR_SORT_ORDER);

		// Live preview
		this.registerEditorExtension(definitionListExtension);
	}

	definitionListPostProcessor: MarkdownPostProcessor = (element: HTMLElement): void => {
		processDefinitionLists(element);
	};
}
