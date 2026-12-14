/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FRANKIE_ONE_URL?: string;
  readonly VITE_FRANKIE_ONE_PUBLISHABLE_KEY?: string;
  readonly VITE_FRANKIE_ONE_SSO_DOMAIN?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
