import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	accountId: "03d91321df63ee580e2e66d6c7e94f8d",
	worker: {
		name: "feriados-chile",
		compatibilityDate: "2026-11-07",
		compatibilityFlags: [
			"nodejs_compat",
			"global_fetch_strictly_public",
		],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		workersDev: true,
		observability: {
			enabled: true,
			traces: {
				enabled: true,
				headSamplingRate: 0.1,
			},
		},
		assets: {
			htmlHandling: "drop-trailing-slash",
		},
		domains: [
			"feriados-chile.com",
		],
		env: {
			ASSETS: bindings.assets(),
		},
	},
});
