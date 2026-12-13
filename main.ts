import { Plugin, MarkdownPostProcessor } from 'obsidian';
import { definitionListExtension } from './src/editor/extension';
import { processDefinitionLists } from './src/reading/processor';

// Run after other plugins' post processors (Dataview's inline fields use 100),
// so content they render inside a paragraph is moved into the list intact.
const POST_PROCESSOR_SORT_ORDER = 1000;

export default class DefinitionListPlugin extends Plugin {
	async onload(): Promise<void> {
		console.log("Definition List Plugin loaded");
		// Register the post processor for reading mode
		this.registerMarkdownPostProcessor(this.definitionListPostProcessor, POST_PROCESSOR_SORT_ORDER);

		// Register the editor extension for live preview mode
		this.registerEditorExtension(definitionListExtension);
	}

	// Post-processor for handling definition lists in reading mode
	definitionListPostProcessor: MarkdownPostProcessor = (element: HTMLElement): void => {
		console.log("Post processor running");
		processDefinitionLists(element);
	};

	onunload() {
		// Placeholder
	}
}
