import { admin, int, obj, opt } from "@earendil-works/pi-roam/v1";
import { ModelProvider, type ProviderTypeId } from "@earendil-works/pi-roam/v1/providers";
import { ollamaPlugin } from "./plugin.ts";
export const typeId = "ollama" as ProviderTypeId;
export const Port = int({ min: 1024, max: 65535 });
export const Ollama = ollamaPlugin.thing("models", {
	implements: ModelProvider,
	version: 1,
	make: { atLeast: admin, for: "people" },
	input: obj({ port: opt(Port) }),
	state: { port: Port },
	ticks: {},
});
