import { ollamaPlugin } from "./plugin.ts";
export const messages = ollamaPlugin.messages({
	en: {
		port: "Local Ollama port",
		invalid: "Enter a port from 1024 to 65535.",
		hint: "Cloud tags send requests through Ollama to a remote service. Choose a local tag for private work.",
		title: "Ollama",
		failed: "Could not refresh Ollama models. Check that Ollama is running.",
	},
	de: {
		port: "Lokaler Ollama-Port",
		invalid: "Port zwischen 1024 und 65535 eingeben.",
		hint: "Cloud-Modelle senden Anfragen über Ollama an einen externen Dienst. Für private Daten ein lokales Modell wählen.",
		title: "Ollama",
		failed: "Modelle nicht aktualisiert. Läuft Ollama?",
	},
});
