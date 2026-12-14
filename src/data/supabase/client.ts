import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createFrankieClient,
  getAppSchema,
  resolveFrankieConfigFromEnv,
  type FrankieClient,
  type FrankieEnv,
} from "@frankie/auth";
import type { Database } from "./database.types";

/**
 * Dual-mode account backend.
 *
 * - **Frankie One mode**: `VITE_FRANKIE_ONE_URL` and `VITE_FRANKIE_ONE_PUBLISHABLE_KEY`
 *   are both set. Auth, `profiles` and `avatars` live in the shared `public` schema;
 *   Cards data (`topics`, `pack_likes`, `review_topic`, `get_pack_like_summary`)
 *   lives in the `cards` schema.
 * - **Legacy mode**: only `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`
 *   (or `VITE_SUPABASE_ANON_KEY`) are set. Everything stays in the legacy project's
 *   `public` schema, and sessions keep the original `frankcards-auth:v1` storage key
 *   so signed-in users are not signed out by this release.
 * - Neither: guest mode (`isSupabaseConfigured() === false`).
 */

const LEGACY_STORAGE_KEY = "frankcards-auth:v1";

const rawEnv = import.meta.env as unknown as Record<string, string | boolean | undefined>;

const readEnv = (key: string): string | undefined => {
  const value = rawEnv[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

const frankieOneUrl = readEnv("VITE_FRANKIE_ONE_URL");
const frankieOneKey = readEnv("VITE_FRANKIE_ONE_PUBLISHABLE_KEY");
const frankieOneMode = Boolean(frankieOneUrl && frankieOneKey);

if (!frankieOneMode && (frankieOneUrl || frankieOneKey) && import.meta.env.DEV) {
  console.warn(
    "[frankie-cards] Only one of VITE_FRANKIE_ONE_URL / VITE_FRANKIE_ONE_PUBLISHABLE_KEY is set; "
      + "falling back to the legacy VITE_SUPABASE_* project.",
  );
}

const resolveConfig = () => {
  if (frankieOneMode) {
    const env: FrankieEnv = {
      VITE_FRANKIE_ONE_URL: frankieOneUrl,
      VITE_FRANKIE_ONE_PUBLISHABLE_KEY: frankieOneKey,
      VITE_FRANKIE_ONE_SSO_DOMAIN: readEnv("VITE_FRANKIE_ONE_SSO_DOMAIN"),
    };
    return resolveFrankieConfigFromEnv(env, { appId: "cards" });
  }

  // Pass only the legacy names, so a half-configured Frankie One pair can never
  // shadow the working legacy project, and keep the pre-migration storage key.
  const legacyEnv: FrankieEnv = {
    VITE_SUPABASE_URL: readEnv("VITE_SUPABASE_URL"),
    VITE_SUPABASE_PUBLISHABLE_KEY: readEnv("VITE_SUPABASE_PUBLISHABLE_KEY"),
    VITE_SUPABASE_ANON_KEY: readEnv("VITE_SUPABASE_ANON_KEY"),
  };
  return resolveFrankieConfigFromEnv(legacyEnv, {
    appId: "cards",
    ssoDomain: null,
    storageKey: LEGACY_STORAGE_KEY,
  });
};

/** One client per page: several clients sharing a storage key race on token refresh. */
const frankieClient: FrankieClient | null = createFrankieClient(resolveConfig());

/** Query surface shared by the root client and `getAppSchema(client, "cards")`. */
export type CardsDataClient = Pick<SupabaseClient<Database>, "from" | "rpc">;

const cardsDataClient: CardsDataClient | null = frankieClient
  ? (frankieOneMode
    ? getAppSchema(frankieClient, "cards") as unknown as CardsDataClient
    : frankieClient as unknown as CardsDataClient)
  : null;

const notConfiguredError = () => new Error(
  "Accounts are not configured. Add VITE_FRANKIE_ONE_URL and VITE_FRANKIE_ONE_PUBLISHABLE_KEY "
    + "(or the legacy VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).",
);

/** `true` when the app talks to Frankie One (`cards` schema, shared accounts). */
export const isFrankieOneMode = (): boolean => frankieOneMode && frankieClient !== null;

/** `true` when either Frankie One or the legacy Supabase project is configured. */
export const isSupabaseConfigured = (): boolean => frankieClient !== null;

/** The shared auth client (Frankie One or legacy), or `null` in guest mode. */
export const getFrankieClient = (): FrankieClient | null => frankieClient;

/**
 * Root client for auth, `public.profiles` and the `avatars` bucket.
 * Kept async so existing callers do not change.
 */
export const getSupabaseClient = async (): Promise<SupabaseClient<Database>> => {
  if (!frankieClient) throw notConfiguredError();
  return frankieClient as unknown as SupabaseClient<Database>;
};

/**
 * Cards data: `topics`, `pack_likes`, `review_topic`, `get_pack_like_summary`.
 * Frankie One → `cards` schema; legacy → the legacy project's `public` schema.
 */
export const getCardsDataClient = async (): Promise<CardsDataClient> => {
  if (!cardsDataClient) throw notConfiguredError();
  return cardsDataClient;
};
