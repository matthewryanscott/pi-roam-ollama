import assert from "node:assert/strict";
import { it } from "node:test";
import { discover } from "../catalog.ts";

it("keeps chat tags, not speech or embedding models", async () => {
	const models = await discover(async (path, id) =>
		path === "/api/tags"
			? { models: [{ name: "speech", capabilities: ["speech"] }, { name: "embedding" }, { name: "chat:latest" }] }
			: {
					capabilities: id === "embedding" ? ["embedding"] : ["vision", "completion", "thinking"],
					model_info: { "test.context_length": 8192 },
				},
	);
	assert.deepEqual(
		models.map((m) => m.id),
		["chat:latest"],
	);
	assert.equal(models[0]?.contextWindow, 8192);
	assert.equal(models[0]?.reasoning, true);
	assert.deepEqual(models[0]?.input, ["text", "image"]);
});
it("rejects an incomplete refresh", async () => {
	await assert.rejects(discover(async () => ({ error: "offline" })));
});

import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, until } from "@earendil-works/pi-roam/v1";
import { kindServer, within } from "@earendil-works/pi-roam/v1/testing";
import { Ollama } from "../contract.ts";
import { ollamaPlugin } from "../plugin.ts";
import server from "../server.ts";

it("refreshes the installed Ollama catalog", { skip: !process.env.OLLAMA_LIVE }, async () => {
	const k = await kindServer(
		{ name: ollamaPlugin.name, root: fileURLToPath(new URL("../", import.meta.url)), server },
		Ollama,
		context,
	);
	try {
		const ann = await k.person("Ann");
		const provider = await k.thingIn(k.pi);
		await k.role(k.pi, provider, { kind: "person", person: ann.person }, "admin");
		await k.holding(ann, k.pi, provider, async (ref, ctx) => {
			await until(ref.modelsRefreshedAt!, (a) => a.kind === "refreshed", within("initial discovery", ctx));
			await ref.refreshModels!({}, ctx);
			await until(ref.modelsRefreshedAt!, (a) => a.kind === "refreshed", within("refresh", ctx));
			const expected = (await discover()).map((m) => m.id).sort();
			assert.ok(expected.length);
			await until(ref.models!, (v) => v.rows.length === expected.length, within("models", ctx));
			assert.deepEqual(
				ref.models?.value.rows.map((m) => m.model),
				expected,
			);
		});
	} finally {
		await k.close();
	}
});
it("uses running context for aliases and the selected local port", async () => {
	const rows = await discover(async (path) => {
		if (path === "/api/tags")
			return {
				models: [
					{ name: "one", digest: "abc" },
					{ name: "two", digest: "abc" },
				],
			};
		if (path === "/api/ps") return { models: [{ digest: "abc", context_length: 4096 }] };
		return { capabilities: ["completion"], parameters: "num_ctx 8192", model_info: { "test.context_length": 32768 } };
	}, 12000);
	assert.deepEqual(
		rows.map((m) => m.contextWindow),
		[4096, 4096],
	);
	assert.equal(rows[0]?.baseUrl, "http://127.0.0.1:12000/v1");
});
