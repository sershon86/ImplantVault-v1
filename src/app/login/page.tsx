'use client';
import React, { useState } from 'react';
import { supabase } from '@lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function LoginPage(){
  const r = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string| null>(null);
  const [loading, setLoading] = useState(false);

  async function bootstrapProfile(){
    const { data: session } = await supabase.auth.getSession();
    const token = session.session?.access_token;
    if (!token) return;
    await fetch('/api/bootstrap-profile', { method:'POST', headers:{ Authorization: `Bearer ${token}` } });
  }

  async function signIn(){
    setLoading(true); setError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if(error){ setError(error.message); return; }
    await bootstrapProfile();
    const uid = data.user?.id;
    if(!uid){ setError('No user'); return; }
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', uid).maybeSingle();
    const role = prof?.role ?? 'patient';
    r.replace(role === 'surgeon' ? '/dashboard' : '/my/implants');
  }

  async function signUp(){
    setLoading(true); setError(null);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if(error){ setError(error.message); return; }
    if(data.user){
      await supabase.from('profiles').insert({ id: data.user.id, role: 'patient' }).catch(()=>{});
    }
    alert('Account created. Please sign in.');
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="label">Email</div>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
        <div className="label mt-3">Password</div>
        <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <button className="btn" onClick={signIn} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
      <button className="btn-secondary" onClick={signUp}>Create Account</button>
    </div>
  );
}
