import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Sem as duas variáveis, o site continua no modo local (só neste aparelho).
export const supabase = url && key ? createClient(url, key) : null;

export async function fetchCatalog() {
  const { data, error } = await supabase
    .from('catalog')
    .select('data')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw error;
  return data?.data || null;
}

export async function saveCatalog(catalog) {
  const { error } = await supabase
    .from('catalog')
    .upsert({ id: 1, data: catalog, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function checkIsAdmin() {
  const { data, error } = await supabase.rpc('is_admin');
  if (error) throw error;
  return data === true;
}

export async function uploadPhoto(blob) {
  const path = `${crypto.randomUUID()}.jpg`;
  const bucket = supabase.storage.from('produtos');
  const { error } = await bucket.upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
