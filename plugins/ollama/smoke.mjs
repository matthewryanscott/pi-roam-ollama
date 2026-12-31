import { openAICompletionsApi } from "@earendil-works/pi-roam/v1/worker";
import { discover } from "./catalog.ts";

const m = (await discover()).find((m) => m.id === "qwen4:latest");
if (!m) throw Error("Missing local model");
const stream = openAICompletionsApi().streamSimple(
	m,
	{ messages: [{ role: "user", content: "Reply only with OK.", timestamp: Date.now() }] },
	{ apiKey: "ollama", maxTokens: 256, signal: AbortSignal.timeout(90000) },
);
const r = await stream.result();
console.log(
	r.stopReason,
	r.errorMessage,
	r.content.filter((c) => c.type === "text"),
);
