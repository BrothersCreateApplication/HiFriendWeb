import "server-only";

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

function getClient(): SupabaseClient {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_KEY env vars — ' +
      'add them in Vercel Dashboard > Environment Variables'
    );
  }
  return createClient(supabaseUrl, supabaseKey);
}

// Lazy singleton — only throws when first used, not at module import time
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!client) {
    client = getClient();
  }
  return client;
}
