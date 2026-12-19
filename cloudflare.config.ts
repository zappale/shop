import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "zappale-shop",
    triggers: [
      triggers.fetch({ pattern: "zappale.com/*", zone: "zappale.com" }),
      triggers.fetch({ pattern: "www.zappale.com/*", zone: "zappale.com" }),
    ],
    workersDev: true,
    entrypoint: "./cloudflare-worker.mjs",
    compatibilityDate: "2026-12-11",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*", "!/studio/*", "!/tryon/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      VINEXT_KV_CACHE: bindings.kv(),
    },
  }),
});
