import Constants from 'expo-constants';
import { supabase } from '@/lib/supabase';

/** Fetch last 30 entries for the current user */
export async function fetchPastEntries() {
  const session = (await supabase.auth.getSession()).data.session;
  if (!session) throw new Error('Not authenticated');
  const { data, error } = await supabase
    .from('entries')
    .select('day, text, mood, source')
    .eq('user_id', session.user.id)
    .order('day', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data;
}


const extra = Constants.expoConfig!.extra as any;
const FUNCTIONS_BASE = extra.FUNCTIONS_BASE ?? `${extra.SUPABASE_URL}/functions/v1`;

/** Save today's one-liner via your upsert_entry function */
export async function saveToday({ content, dateKey }: { content: string; dateKey: string }) {
  const session = (await supabase.auth.getSession()).data.session;
  if (!session) throw new Error('Not authenticated');

  const user_id = session.user.id;
  if (!content) throw new Error('No content available to save.');

  const res = await fetch(`${FUNCTIONS_BASE}/upsert_entry`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: extra.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ user_id, day: dateKey, text: content, source: 'mobile' }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/** Compile story via your create_story function */
export async function compileStory({ from, to, title }: { from: string; to: string; title?: string }) {
  const session = (await supabase.auth.getSession()).data.session;
  if (!session) throw new Error('Not authenticated');

  const res = await fetch(`${FUNCTIONS_BASE}/compile_story`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: extra.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ from, to, title }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json(); // { ok, id, title, md_path? }
}

/** List stories from DB */
export async function listStories() {
  const { data, error } = await supabase
    .from('stories')
    .select('id,title,from_day,to_day,md_path,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

/** Get a signed URL for private markdown (optional path) */
export async function getSignedUrl(md_path: string) {
  const { data, error } = await supabase.storage
    .from('stories-md')
    .createSignedUrl(md_path, 60 * 5); // 5 minutes
  if (error) throw error;
  return data.signedUrl;
}

/** Download markdown text directly (no WebView) */
export async function downloadMd(md_path: string) {
  const { data, error } = await supabase.storage.from('stories-md').download(md_path);
  if (error) throw error;
  const text = await new Response(data).text();
  return text;
}
