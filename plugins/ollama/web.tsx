import { Stack, Text } from "@earendil-works/elanor-react";
import { defineFacet, type InputOf, Translations } from "@earendil-works/pi-roam/v1";
import {
	ComputerIcon,
	ErrorLine,
	InputRow,
	type MakeProps,
	RowList,
	RowNote,
	type ThingSettingsProps,
	thingPage,
	useAction,
	useMakeState,
	useMessages,
} from "@earendil-works/pi-roam/v1/web";
import { ModelsRefreshedRow, ModelsRow, PromptCacheSettings } from "@earendil-works/pi-roam/v1/web/providers";
import { useState } from "react";
import { origin } from "./catalog.ts";
import { Ollama } from "./contract.ts";
import { messages } from "./messages.ts";

function Make({ onState, blocked }: MakeProps<InputOf<typeof Ollama>>) {
	const { t } = useMessages(messages);
	const [value, set] = useState("11434");
	useMakeState(onState, () => {
		const port = Number(value);
		if (!/^\d+$/.test(value) || port < 1024 || port > 65535) return { kind: "missing", line: t("invalid") };
		return { kind: "ready", input: { port }, name: "Ollama" };
	}, [value, t]);
	return (
		<div inert={blocked}>
			<RowList>
				<InputRow label={t("port")} value={value} onChange={set} />
			</RowList>
			<RowNote>{t("hint")}</RowNote>
		</div>
	);
}
const read = ["port", "info", "models", "modelsRefreshedAt", "promptCache"] as const;
function Settings({ thing, held, readOnly }: ThingSettingsProps<typeof Ollama, typeof read>) {
	const { info, models, modelsRefreshedAt, promptCache } = held.data;
	const manage = readOnly ? undefined : held.can.manage;
	const action = useAction(held.can.manage);
	const { t } = useMessages(messages);
	return (
		<Stack gap="small" align="stretch">
			<Text>{origin(held.data.port)}</Text>
			<RowList>
				<ModelsRow models={models.rows} providerName={info.providerName} />
				<ModelsRefreshedRow
					refreshedAt={modelsRefreshedAt}
					refresh={
						manage
							? { run: () => void action.run((ctx) => manage.refreshModels({}, ctx)), pending: action.pending }
							: undefined
					}
				/>
			</RowList>
			<ErrorLine text={info.catalog.kind === "failed" ? t("failed") : action.error} />
			<PromptCacheSettings provider={thing} promptCache={promptCache} set={manage?.setPromptCache} />
		</Stack>
	);
}
export default defineFacet((_host, self) => {
	thingPage(self, Ollama, {
		title: messages.message("title"),
		configuration: true,
		icon: ComputerIcon,
		views: [],
		make: { component: Make },
		settings: { component: Settings, read },
	});
	self.contribute(Translations, messages.translations);
});
