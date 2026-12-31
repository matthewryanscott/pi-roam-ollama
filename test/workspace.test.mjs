import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const json = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
test("Pi Roam and npm discover the same plugins", () => {
	const root = json("package.json");
	assert.deepEqual(root.chord.plugins, ["plugins/ollama"]);
	assert.deepEqual(root.workspaces, root.chord.plugins);
});
for (const entry of readdirSync(new URL("../plugins/", import.meta.url), { withFileTypes: true })) {
	if (!entry.isDirectory()) continue;
	const slug = entry.name;
	test(`${slug} follows the naming and opt-in rules`, () => {
		const manifest = json(`plugins/${slug}/plugin.json`);
		const pkg = json(`plugins/${slug}/package.json`);
		assert.equal(manifest.name, `matthewryanscott.${slug}`);
		assert.equal(pkg.name, `@matthewryanscott/pi-${slug}`);
		assert.equal(pkg.version, manifest.version);
		assert.equal(manifest.default, "off");
	});
}
