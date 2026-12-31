import { defineFacet, type EpochMs, type IdOf, type JsonValue, method, obj, unknown } from "@earendil-works/pi-roam/v1";
import {
	DEFAULT_PROMPT_CACHE,
	ModelCatalog,
	ModelId,
	type ModelProviderInfo,
	ModelsRefreshedAt,
	PromptCache,
	ProviderId,
} from "@earendil-works/pi-roam/v1/providers";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import {
	CheckSchedule,
	ModelDefinitions,
	ModelRows,
	modelDefinition,
	modelInfo,
	modelRows,
	setPromptCache,
} from "@earendil-works/pi-roam/v1/server/providers";
import { api, discover } from "./catalog.ts";
import { Ollama, Port, typeId } from "./contract.ts";
import { messages } from "./messages.ts";
import { ollamaPlugin } from "./plugin.ts";

const Catalog = ollamaPlugin.local("catalog", {
	version: 1,
	params: { provider: ProviderId },
	members: {
		rows: ModelRows,
		status: ModelCatalog,
		at: ModelsRefreshedAt,
		definition: method(obj({ model: ModelId }), unknown()),
		refresh: method(obj({})),
	},
});
const endpoint = ollamaPlugin.thingValue(Ollama, "port", { version: 1, schema: Port, empty: 11434 });
const cache = ollamaPlugin.thingValue(Ollama, "prompt-cache", {
	version: 1,
	schema: PromptCache,
	empty: DEFAULT_PROMPT_CACHE,
});
export default defineFacet((host, facet) => {
	host.serve<typeof Catalog>(Catalog, ({ provider }, self) => {
		const port = endpoint.at(self, provider as IdOf<typeof Ollama>).value;
		const schedule = new CheckSchedule();
		schedule.dueAt(0);
		const models = self.writable<Awaited<ReturnType<typeof discover>>>([]);
		const at = self.writable<ModelsRefreshedAt>({ kind: "never" });
		const status = self.writable<ModelCatalog>({ kind: "listed" });
		let pending: Promise<null> | undefined;
		const refresh = (signal?: AbortSignal) => {
			pending ??= (async () => {
				try {
					const timeout = AbortSignal.timeout(30000);
					const next = await discover(
						api(signal ? AbortSignal.any([timeout, signal]) : timeout, port.value),
						port.value,
					);
					models.set(next);
					status.set({ kind: "listed" });
					at.set({ kind: "refreshed", at: Date.now() as EpochMs });
					schedule.dueIn(300000);
				} catch (error) {
					status.set({ kind: "failed", message: messages.message("failed"), details: String(error) });
					schedule.dueIn(60000);
					throw error;
				} finally {
					pending = undefined;
				}
				return null;
			})();
			return pending;
		};
		self.onLive((ctx) =>
			schedule.run(async (c) => {
				await refresh(c.abortSignal).catch(() => null);
			}, ctx),
		);
		return {
			rows: modelRows(
				self,
				self.derive([models], ([all]) => all.map(modelInfo)),
			),
			status: self.derive([status], ([s]) => s),
			at: self.derive([at], ([a]) => a),
			refresh: (_, ctx) => refresh(ctx.abortSignal),
			definition: async ({ model }) => {
				const found = models.value.find((m) => m.id === model);
				return found ? modelDefinition(found) : null;
			},
		};
	});
	facet.contribute(ModelDefinitions, [
		{
			kind: Ollama.name,
			typed: async () => [],
			definition: async (provider, model, ctx) =>
				((await (await ctx.get(Catalog, { provider })).definition({ model }, ctx)) ?? undefined) as
					| JsonValue
					| undefined,
		},
	]);
	thingServer(host, Ollama, {
		values: [cache, endpoint],
		making: async ({ thing, input }, ctx) => {
			await endpoint.start(thing, input.port ?? 11434, ctx);
		},
		implement: ({ self, thing }) => {
			const catalog = self.get(Catalog, { provider: thing });
			const prompt = cache.at(self, thing);
			return {
				port: endpoint.at(self, thing).value,
				info: self.derive(
					[catalog.status],
					([status]): ModelProviderInfo => ({
						providerName: "Ollama",
						providerType: typeId,
						method: "api_key",
						status: "signedIn",
						catalog: status,
					}),
				),
				models: self.list("models", catalog.rows).value,
				modelsRefreshedAt: self.derive([catalog.at], ([value]) => value),
				refreshModels: (_, ctx) => catalog.refresh({}, ctx),
				authorize: async () => ({ auth: { apiKey: "ollama" }, source: "Ollama" }),
				signInAgain: async () => null,
				promptCache: prompt.value,
				setPromptCache: (change, ctx) => setPromptCache(prompt, change, ctx),
			};
		},
	});
});
