import { defineFacet } from "@earendil-works/pi-roam/v1";
import { openAICompletionsApi } from "@earendil-works/pi-roam/v1/worker";
import { thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { ModelProviderCode } from "@earendil-works/pi-roam/v1/worker/providers";
import { Ollama, typeId } from "./contract.ts";
export default defineFacet((_host, self) => {
	thingHarness(self, Ollama);
	self.contribute(ModelProviderCode, [
		{
			kind: Ollama.name,
			load: async () => ({
				id: typeId,
				name: "Ollama",
				auth: { apiKey: { name: "Ollama", resolve: async () => undefined } },
				chatApis: ["openai-completions"],
				getModels: () => [],
				...openAICompletionsApi(),
			}),
		},
	]);
});
