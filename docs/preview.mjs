import { createServer } from "node:http";
import { resolve } from "node:path";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { openPage, owner, PHONE, thingsStore } from "@earendil-works/pi-roam/v1/testing";
import { Ollama } from "../plugins/ollama/contract.ts";

const models = ["gemma3:4b", "llama3.2:3b", "qwen3:8b"].map((name) => ({ name }));
const api = createServer((req, res) => {
	req.resume();
	res.setHeader("Content-Type", "application/json");
	res.end(
		JSON.stringify(
			req.url === "/api/tags"
				? { models }
				: req.url === "/api/ps"
					? { models: [] }
					: { capabilities: ["completion"], model_info: { "test.context_length": 32768 } },
		),
	);
});
await new Promise((r) => api.listen(0, "127.0.0.1", r));
api.unref();
const page = await openPage({ plugins: [resolve("plugins/ollama")], as: owner, viewport: PHONE }, ctx);
const b = page.browser;
try {
	const s = await thingsStore(page.server.host, ctx),
		by = { kind: "person", person: page.as.person };
	await s.make({ workspace: s.pi, kind: Ollama.name, name: "Ollama", input: { port: api.address().port }, by }, ctx);
	const chat = await s.makeWorkspace(
		{ workspace: s.pi, kind: SessionWorkspace.name, name: "Local chat", input: { model: null, location: null }, by },
		ctx,
	);
	await page.open(`/w/${s.pi}/${chat}?app=pi.coding.app`);
	const wait = (ms) => new Promise((r) => setTimeout(r, ms));

	const picker = `button[aria-label="Model"]`;
	await b.wait(`!!document.querySelector('${picker}')`);
	await b.click(picker);
	await b.click(`[data-providers-model="llama3.2:3b"]`);
	await b.wait(`document.querySelector('${picker}')?.textContent.includes('llama3.2:3b')`);
	await wait(350);
	await b.click(picker);
	await b.wait(`!!document.querySelector('[data-providers-model="llama3.2:3b"][aria-selected="true"]')`);
	await wait(450);
	await b.screenshot(resolve(process.argv[2] ?? "picker-full.png"));
} finally {
	await page.close(ctx);
	api.close();
}
