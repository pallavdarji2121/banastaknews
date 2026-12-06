
import { bindings, defineConfig, defineWorker } from "cf/config";
import { loadEnv } from "vite";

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

export default defineConfig({
  worker: defineWorker({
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
      // Existing bindings
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),

      VINEXT_KV_CACHE: bindings.kv(),


      // Production public configuration
      NEXT_PUBLIC_SITE_URL: bindings.text(siteUrl),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text(supabaseUrl),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.text(supabaseAnonKey),
    },
  }),
});
