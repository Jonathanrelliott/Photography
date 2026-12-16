import { getSupabaseAdmin } from '../config/supabase.js';

export async function listFinanceEntries(env) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('finance_entries')
    .select('*')
    .order('occurred_on', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function createFinanceEntry(env, userId, payload) {
  const supabase = getSupabaseAdmin(env);
  const row = {
    type: payload.type === 'expense' ? 'expense' : 'income',
    amount_cents: Math.max(0, Math.round(Number(payload.amount) * 100)) || 0,
    description: payload.description || null,
    category: payload.category || null,
    occurred_on: payload.occurred_on || new Date().toISOString().slice(0, 10),
    gallery_id: payload.gallery_id || null,
    created_by: userId,
  };

  const { data, error } = await supabase.from('finance_entries').insert(row).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateFinanceEntry(env, id, payload) {
  const supabase = getSupabaseAdmin(env);
  const mapped = {
    ...(payload.type !== undefined ? { type: payload.type === 'expense' ? 'expense' : 'income' } : {}),
    ...(payload.amount !== undefined ? { amount_cents: Math.max(0, Math.round(Number(payload.amount) * 100)) || 0 } : {}),
    ...(payload.description !== undefined ? { description: payload.description || null } : {}),
    ...(payload.category !== undefined ? { category: payload.category || null } : {}),
    ...(payload.occurred_on !== undefined ? { occurred_on: payload.occurred_on } : {}),
    ...(payload.gallery_id !== undefined ? { gallery_id: payload.gallery_id || null } : {}),
  };

  const { data, error } = await supabase
    .from('finance_entries')
    .update(mapped)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      const err = new Error('Entry not found');
      err.status = 404;
      throw err;
    }
    throw new Error(error.message);
  }
  return data;
}

export async function deleteFinanceEntry(env, id) {
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase.from('finance_entries').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return { ok: true };
}
