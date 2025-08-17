'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@lib/supabaseClient';
import SectionCard from '@components/SectionCard';
import { useRouter } from 'next/navigation';

type ProcRow = {
  id: string;
  type: 'knee'|'hip';
  side: 'left'|'right';
  surgery_date: string;
};

type Radiograph = { id:string; storage_key:string; kind:string; url?:string };

export default function MyImplantsPage(){
  const r = useRouter();
  const [procedures, setProcedures] = useState<ProcRow[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, Radiograph[]>>({}); // by procedure id

  useEffect(() => {
    (async () => {
      // 1) get all patients current user can access
      const { data: user } = await supabase.auth.getUser();
      if(!user.user){ r.replace('/login'); return; }
      const { data: access } = await supabase.from('patient_access').select('patient_id').eq('user_id', user.user.id);
      const pids = (access ?? []).map(a => a.patient_id);
      if(pids.length === 0){ setProcedures([]); return; }

      // 2) get their procedures
      const { data: procs } = await supabase.from('procedures')
        .select('id, type, side, surgery_date, patient_id')
        .in('patient_id', pids)
        .order('surgery_date', { ascending: false });
      setProcedures((procs ?? []) as any);

      // 3) fetch radiographs for each, then sign temporary URLs
      const byProc: Record<string, Radiograph[]> = {};
      for (const pr of (procs ?? [])) {
        const { data: rads } = await supabase.from('radiographs')
          .select('id, storage_key, kind')
          .eq('procedure_id', pr.id).limit(2);
        const arr: Radiograph[] = [];
        for (const rad of (rads ?? [])) {
          const { data: signed } = await supabase.storage.from('radiographs').createSignedUrl(rad.storage_key, 60*5);
          arr.push({ ...rad, url: signed?.signedUrl });
        }
        byProc[pr.id] = arr;
      }
      setThumbs(byProc);
    })();
  }, []);

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">My Implants</div>
      {procedures.length === 0 && (
        <SectionCard>
          <div className="text-sm text-gray-600">No linked procedures yet. Ask your surgeon to link your account.</div>
        </SectionCard>
      )}
      {procedures.map(pr => (
        <SectionCard key={pr.id}>
          <div className="flex items-center justify-between">
            <div className="font-semibold capitalize">{pr.type} — {pr.side} — {new Date(pr.surgery_date).toLocaleDateString()}</div>
            <button className="btn-secondary w-auto px-3 py-2" onClick={()=>r.push(`/my/implants/${pr.id}`)}>View</button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {(thumbs[pr.id] ?? []).map(t => (
              <a key={t.id} href={t.url} target="_blank" className="block border rounded-lg overflow-hidden">
                {t.url ? <img src={t.url} alt={t.kind} /> : <div className="p-6 text-sm text-center text-gray-500">{t.kind}</div>}
              </a>
            ))}
            {(thumbs[pr.id]?.length ?? 0) === 0 && (
              <div className="text-sm text-gray-500">No images yet.</div>
            )}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
