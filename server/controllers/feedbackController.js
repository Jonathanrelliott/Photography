import { getSupabaseAdmin } from '../config/supabase.js';

export async function submitFeedback(env, galleryId, { userId, name, email, message, rating }) {
  if (!message || !message.trim()) {
    const err = new Error('Feedback message is required');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_feedback')
    .insert({
      gallery_id: galleryId,
      user_id: userId || null,
      name: name || null,
      email: email || null,
      message: message.trim(),
      rating: rating || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listFeedback(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_feedback')
    .select('*')
    .eq('gallery_id', galleryId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}
