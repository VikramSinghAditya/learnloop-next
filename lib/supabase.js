import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// If the keys are missing the site still builds and runs; database features
// simply show a friendly message instead of crashing.
export const supabase = url && key ? createClient(url, key) : null;
