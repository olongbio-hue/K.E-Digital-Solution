import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;

export interface SupabaseDiagnosticStatus {
  configured: boolean;
  connected: boolean;
  schemaReady: boolean;
  missingTables: string[];
  counts: Record<string, number>;
  detail: string;
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseServerConfigured()) {
    return null;
  }
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }
  return cachedAdminClient;
}

const CORE_TABLES = [
  'product_categories',
  'products',
  'service_inquiries',
  'orders',
  'courses',
  'applications',
  'site_settings',
] as const;

export async function checkSupabaseSchemaStatus(): Promise<SupabaseDiagnosticStatus> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      configured: false,
      connected: false,
      schemaReady: false,
      missingTables: [...CORE_TABLES],
      counts: {},
      detail: 'SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum ditetapkan di Secrets.',
    };
  }

  const missingTables: string[] = [];
  const counts: Record<string, number> = {};
  let authOrNetworkError: string | null = null;

  await Promise.all(
    CORE_TABLES.map(async (table) => {
      try {
        const { count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });

        if (error) {
          const msg = `${error.code || ''} ${error.message || ''}`.toLowerCase();
          if (
            error.code === 'PGRST205' ||
            error.code === '42P01' ||
            msg.includes('could not find the table') ||
            msg.includes('does not exist')
          ) {
            missingTables.push(table);
          } else {
            authOrNetworkError = error.message || 'Gagal menghubungi pangkalan data Supabase.';
          }
        } else {
          counts[table] = count ?? 0;
        }
      } catch (err) {
        authOrNetworkError = err instanceof Error ? err.message : 'Ralat rangkaian Supabase.';
      }
    })
  );

  if (authOrNetworkError && missingTables.length === 0 && Object.keys(counts).length === 0) {
    return {
      configured: true,
      connected: false,
      schemaReady: false,
      missingTables: [],
      counts: {},
      detail: `Sambungan ke Supabase gagal: ${authOrNetworkError}`,
    };
  }

  if (missingTables.length > 0) {
    return {
      configured: true,
      connected: true,
      schemaReady: false,
      missingTables,
      counts,
      detail: `Supabase bersambung, tetapi ${missingTables.length} jadual belum dicipta. Sila jalankan skrip SQL di Supabase SQL Editor.`,
    };
  }

  return {
    configured: true,
    connected: true,
    schemaReady: true,
    missingTables: [],
    counts,
    detail: 'Supabase bersambung dan semua jadual utama telah sedia.',
  };
}
