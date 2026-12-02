/**
 * Lightweight zero-dependency Supabase REST client (Select, Insert, Update, Delete, Ping).
 * Reads credentials from `.env` (VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY).
 * Falls back safely without breaking the UI if a table hasn't been created yet.
 */

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://nrcuhbuerfgaxdyaogxm.supabase.co';

export const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Wi3wCFOIUxnl2wXT1DWR6A_lPVpLdBd';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

const headers = (extra = {}) => ({
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  ...extra,
});

/** Select rows from a Supabase table */
export async function supabaseSelect(table, query = 'select=*') {
  if (!isSupabaseConfigured) return { data: null, error: 'Not configured' };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
      method: 'GET',
      headers: headers(),
    });
    if (!res.ok) return { data: null, error: (await res.text()) || `HTTP ${res.status}` };
    return { data: await res.json(), error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

/** Insert one row into a Supabase table */
export async function supabaseInsert(table, payload) {
  if (!isSupabaseConfigured) return { data: null, error: 'Not configured' };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: headers({ Prefer: 'return=representation' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { data: null, error: (await res.text()) || `HTTP ${res.status}` };
    return { data: await res.json(), error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

/** Update rows matching filter (e.g. `id=eq.5`) */
export async function supabaseUpdate(table, filter, payload) {
  if (!isSupabaseConfigured) return { data: null, error: 'Not configured' };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, {
      method: 'PATCH',
      headers: headers({ Prefer: 'return=representation' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { data: null, error: (await res.text()) || `HTTP ${res.status}` };
    return { data: await res.json(), error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

/** Delete rows matching filter (e.g. `id=eq.5`) */
export async function supabaseDelete(table, filter) {
  if (!isSupabaseConfigured) return { error: 'Not configured' };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, {
      method: 'DELETE',
      headers: headers(),
    });
    if (!res.ok) return { error: (await res.text()) || `HTTP ${res.status}` };
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
}

/** Quick connectivity check against the Supabase REST endpoint */
export async function pingSupabase() {
  if (!isSupabaseConfigured) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      method: 'GET',
      headers: headers(),
    });
    return res.ok;
  } catch {
    return false;
  }
}
