import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const supabaseConfigured = Boolean(url && publishableKey);

export const supabase = supabaseConfigured
  ? createClient(url!, publishableKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
  }
  return supabase;
}

export type SupabaseClientRecord = {
  id: string;
  auth_user_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  client_code: string | null;
  created_at: string;
  updated_at: string;
};

export async function signUpClient(input: {
  email: string;
  password: string;
  name: string;
  phone: string;
}) {
  const client = requireSupabase();
  return client.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      data: { name: input.name.trim(), phone: input.phone.trim() },
    },
  });
}

export async function signInClient(email: string, password: string) {
  const client = requireSupabase();
  return client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
}

export async function signInStaff(email: string, password: string) {
  const result = await signInClient(email, password);
  if (result.error || !result.data.user) return result;
  const { data: roleRow, error: roleError } = await requireSupabase()
    .from('user_roles').select('role').eq('user_id', result.data.user.id).maybeSingle();
  if (roleError || !roleRow || !['admin', 'staff'].includes(roleRow.role)) {
    await requireSupabase().auth.signOut();
    return { data: { user: null, session: null }, error: new Error('This account is not authorised for the BuySmart management desk.') } as typeof result;
  }
  return result;
}

export async function signOutSupabase() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export function subscribeToSupabaseTables(
  tables: string[],
  onChange: () => void,
) {
  if (!supabaseConfigured || !supabase) return () => undefined;
  const channel = supabase.channel(`buysmart-live-${crypto.randomUUID()}`);
  for (const table of tables) {
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      onChange,
    );
  }
  channel.subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
