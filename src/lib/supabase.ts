import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.generated';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseEnabled = Boolean(url && publishableKey);

export const supabase: SupabaseClient<Database> | null = isSupabaseEnabled
  ? createClient<Database>(url!, publishableKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
