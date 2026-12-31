import type { Api, Model } from "@earendil-works/pi-roam/v1";
export const origin = (port: number) => `http://127.0.0.1:${port}`;
type Read = (path: string, id?: string) => Promise<unknown>;
export function api(signal: AbortSignal, port: number): Read {
	return async (path, id) => {
		const response = await fetch(origin(port) + path, {
			signal,
			redirect: "error",
			...(id
				? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ model: id }) }
				: {}),
		});
		if (!response.ok) throw new Error(`Ollama ${path}: HTTP ${response.status}`);
		return response.json();
	};
}
function object(value: unknown): Record<string, unknown> {
	if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid Ollama response");
	return value as Record<string, unknown>;
}
export async function discover(read?: Read, port = 11434) {
	read ??= api(AbortSignal.timeout(30000), port);
	const tags = object(await read("/api/tags")).models;
	if (!Array.isArray(tags)) throw new Error("Missing Ollama model list");
	const active = new Map<string, number>();
	const running = await read("/api/ps").catch(() => null);
	if (running) {
		const list = object(running).models;
		if (Array.isArray(list))
			for (const item of list) {
				const { digest, context_length: n } = object(item);
				if (typeof digest === "string" && typeof n === "number" && Number.isSafeInteger(n) && n > 0)
					active.set(digest, n);
			}
	}
	const models = new Map<string, Model<Api>>();
	for (const entry of tags) {
		const tag = object(entry);
		const id = tag.name ?? tag.model;
		if (typeof id !== "string" || !id) throw new Error("Missing Ollama model name");
		if (Array.isArray(tag.capabilities) && tag.capabilities.length && !tag.capabilities.includes("completion"))
			continue;
		const detail = object(await read("/api/show", id));
		const caps = detail.capabilities ?? tag.capabilities;
		if (!Array.isArray(caps)) throw new Error(`Missing capabilities for ${id}`);
		if (!caps.includes("completion")) continue;
		const metadata = object(detail.model_info ?? {});
		const maximum = Object.entries(metadata).find(([key]) => key.endsWith(".context_length"))?.[1];
		const configured = Number(String(detail.parameters ?? "").match(/^num_ctx\s+(\d+)/m)?.[1]);
		const contextWindow =
			(typeof tag.digest === "string" && active.get(tag.digest)) ||
			configured ||
			(typeof maximum === "number" && Number.isSafeInteger(maximum) && maximum > 0 ? maximum : 4096);
		models.set(id, {
			id,
			name: id,
			api: "openai-completions",
			provider: "ollama",
			baseUrl: `${origin(port)}/v1`,
			reasoning: caps.includes("thinking"),
			input: caps.includes("vision") ? ["text", "image"] : ["text"],
			contextWindow,
			maxTokens: Math.min(8192, Math.ceil(contextWindow / 2)),
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			compat: {
				supportsDeveloperRole: false,
				supportsStore: false,
				maxTokensField: "max_tokens",
				supportsReasoningEffort: false,
			},
		});
	}
	return [...models.values()];
}
