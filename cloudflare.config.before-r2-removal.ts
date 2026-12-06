
import { bindings, defineConfig, defineWorker } from "cf/config";
import { loadEnv } from "vite";
import { createWorkersResponseStoreServiceBindingConfig } from "@vinext/cloudflare/cache/config";

// Explicitly load production environment variables
const productionEnv = loadEnv("production", process.cwd(), "");

// Validate required public configuration
const siteUrl = productionEnv.NEXT_PUBLIC_SITE_URL;
const supabaseUrl = productionEnv.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = productionEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!siteUrl || !supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing required production environment variables. Check .env.production."
  );
}

// Configure existing Response Store
const responseStore =
  await createWorkersResponseStoreServiceBindingConfig({
    worker: {
      name: "banas-tak-response-store",
      compatibilityDate: "2026-12-05",
    },
    bucket: "banas-tak-response-store-cache-bodies",
  });

export const responseStoreServiceBinding =
  responseStore.serviceBindingWorker;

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
      runWorkerFirst: [
        "/*",
        "!/_next/static/*",
        "!/*/_next/static/*",
      ],
    },

    env: {
      ...responseStore.applicationWorker.env,

      // Existing bindings
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),

      // Production public configuration
      NEXT_PUBLIC_SITE_URL: bindings.text(siteUrl),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text(supabaseUrl),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.text(supabaseAnonKey),
    },
  }),
});
