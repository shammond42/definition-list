import { defineConfig, globalIgnores } from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";

export default defineConfig([
	globalIgnores([
		"node_modules",
		"main.js",
		"test-vault",
		"esbuild.config.mjs",
		"version-bump.mjs",
		"vitest.config.mts",
		"package-lock.json",
		"versions.json",
		"tsconfig.json",
	]),
	...obsidianmd.configs.recommended,
	{
		languageOptions: {
			parserOptions: {
				projectService: { allowDefaultProject: ["eslint.config.mjs"] },
				tsconfigRootDir: import.meta.dirname,
			},
		},
	},
]);
