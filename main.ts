import { Plugin, MarkdownPostProcessor, MarkdownView } from 'obsidian';
import { definitionListExtension } from './src/editor/extension';
import { processDefinitionLists } from './src/reading/processor';

export default class DefinitionListPlugin extends Plugin {
	async onload(): Promise<void> {
		console.log("Definition List Plugin loaded");
		// Register the post processor for reading mode
		this.registerMarkdownPostProcessor(this.definitionListPostProcessor);

		// Register the editor extension for live preview mode
		this.registerEditorExtension(definitionListExtension);
	}

	// Post-processor for handling definition lists in reading mode
	definitionListPostProcessor: MarkdownPostProcessor = (element: HTMLElement): void => {
		const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!activeView || activeView.getMode() === "source") return;

		console.log("Post processor running");
		processDefinitionLists(element);
	};

	onunload() {
		// Placeholder
	}
}
