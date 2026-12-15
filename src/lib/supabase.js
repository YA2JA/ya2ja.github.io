import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    'Configuration Supabase manquante. En local, créez .env.local à partir de .env.example. ' +
    'Sur GitHub Pages, configurez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans Settings > Secrets and variables > Actions.'
  );
}

export const supabase = createClient(url, anonKey);
