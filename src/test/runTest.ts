import * as path from 'path';

import { runTests } from '@vscode/test-electron';

async function main() {
	try {
		// The folder containing the Extension Manifest package.json
		// Passed to `--extensionDevelopmentPath`
		const extensionDevelopmentPath = path.resolve(__dirname, '../../');

		// The path to test runner
		// Passed to --extensionTestsPath
		const extensionTestsPath = path.resolve(__dirname, './suite/index');

		// Download VS Code, unzip it and run the integration test
		await runTests({
			extensionDevelopmentPath,
			extensionTestsPath,
			// The legacy win32-archive endpoint returns 404 for current VS Code builds.
			platform: process.platform === 'win32' ? 'win32-x64-archive' : undefined
		});
	} catch (err) {
		console.error('Failed to run tests');
		process.exit(1);
	}
}

main();
