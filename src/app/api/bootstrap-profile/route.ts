import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
  const auth = request.headers.get('Authorization');
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const token = auth.replace('Bearer ', '');
  const { data: userRes, error } = await supabase.auth.getUser(token);
  if (error || !userRes.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const uid = userRes.user.id;

  const { data: existing } = await supabase.from('profiles').select('id').eq('id', uid).maybeSingle();
  if (!existing) {
    await supabase.from('profiles').insert({ id: uid, role: 'patient' });
  }
  return NextResponse.json({ ok: true });
}
