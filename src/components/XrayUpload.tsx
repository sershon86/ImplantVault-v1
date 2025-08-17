'use client';
import React, { useState } from 'react';
import { supabase } from '@lib/supabaseClient';

export default function XrayUpload({ procedureId }:{ procedureId: string }){
  const [ap, setAp] = useState<File|null>(null);
  const [lat, setLat] = useState<File|null>(null);
  const [status, setStatus] = useState<string>('');

  async function uploadOne(kind:'AP'|'Lateral', file: File){
    setStatus(`Requesting signed URL for ${kind}...`);
    const { data: session } = await supabase.auth.getSession();
    const token = session.session?.access_token;
    const { data, error } = await supabase.functions.invoke('init-upload', {
      body: { procedureId, kind },
      headers: { Authorization: `Bearer ${token}` }
    });
    if (error) throw new Error(error.message || 'Failed to init upload');
    const { signedUrl } = data as any;
    setStatus(`Uploading ${kind}...`);
    const res = await fetch(signedUrl, { method: 'PUT', headers: { 'x-upsert': 'true' }, body: file });
    if (!res.ok) throw new Error(`Upload ${kind} failed`);
    setStatus(`${kind} uploaded ✓`);
  }

  async function handleUpload(){
    try{
      if(ap) await uploadOne('AP', ap);
      if(lat) await uploadOne('Lateral', lat);
      setStatus(s => s + ' All done.');
    }catch(e:any){
      setStatus(e.message);
    }
  }

  return (
    <div className="space-y-3">
      <div className="row">
        <div className="card">
          <div className="font-semibold mb-1">AP</div>
          <input type="file" accept="image/*" onChange={e=>setAp(e.target.files?.[0]??null)} />
        </div>
        <div className="card">
          <div className="font-semibold mb-1">Lateral</div>
          <input type="file" accept="image/*" onChange={e=>setLat(e.target.files?.[0]??null)} />
        </div>
      </div>
      <button className="btn" onClick={handleUpload}>Upload Selected</button>
      {status && <div className="text-sm text-gray-600">{status}</div>}
    </div>
  );
}
