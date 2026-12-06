import { loadEnv } from "vite";
import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreServiceBindingConfig } from "@vinext/cloudflare/cache/config";

const productionEnv = loadEnv("production", process.cwd(), "");

const responseStore = await createWorkersResponseStoreServiceBindingConfig({
  worker: {
    name: "banas-tak-response-store",
    compatibilityDate: "2026-12-05",
  },
  bucket: "banas-tak-response-store-cache-bodies",
});

export const responseStoreServiceBinding = responseStore.serviceBindingWorker;

export default defineConfig({
  worker: defineWorker({
    ...responseStore.applicationWorker,
    name: "banastaknews",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-05",

    workersDev: false,
    previewUrls: false,

    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },

    env: {
      ...responseStore.applicationWorker.env,

      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),

      NEXT_PUBLIC_SITE_URL: bindings.text(
        process.env.NEXT_PUBLIC_SITE_URL!
      ),

      NEXT_PUBLIC_SUPABASE_URL: bindings.text(
        process.env.NEXT_PUBLIC_SUPABASE_URL!
      ),

      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.text(
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      ),
    },
  }),
});
