import { createClient } from "@supabase/supabase-js";

// Publishable (browser-safe) values. Override them in .env for another project.
const SUPABASE_URL = import.meta.env.SUPABASE_URL ||
  import.meta.env.SUPABASE_PUBLIC_URL ||
  import.meta.env.VITE_SUPABASE_URL ||
  "https://yxvajwjiqwcnycvsyoji.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_ywtX4cPtl_HxuJtQIr5pIQ_Lh_-v3-x";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    experimental: {
      passkey: true,
    },
  },
});
