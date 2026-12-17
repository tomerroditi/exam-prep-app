import { createClient } from "@supabase/supabase-js";
import { createLocalStore } from "./localStore";
import { createSupabaseStore } from "./supabaseStore";
import type { DataStore } from "./types";

export * from "./types";
export { cleanStudentName } from "./names";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
// Public by design, like the anon key. Set it only together with captcha protection in Supabase.
const captchaSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || null;

/** Supabase when the env file is filled in, device storage otherwise. Screens cannot tell the difference. */
export const store: DataStore = url && anonKey ? createSupabaseStore(createClient(url, anonKey), { url, anonKey, captchaSiteKey }) : createLocalStore();
