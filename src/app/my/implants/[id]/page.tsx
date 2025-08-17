'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@lib/supabaseClient';
import SectionCard from '@components/SectionCard';

export default function MyImplantDetail(){
  const params = useParams<{id:string}>();
  const procedureId = params.id as string;

  const [proc, setProc] = useState<any>(null);
  const [implant, setImplant] = useState<any>(null);
  const [knee, setKnee] = useState<any>(null);
  const [hip, setHip] = useState<any>(null);
  const [rads, setRads] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data: pr } = await supabase.from('procedures').select('*').eq('id', procedureId).single();
      setProc(pr);
      const { data: im } = await supabase.from('implants').select('*').eq('procedure_id', procedureId).maybeSingle();
      setImplant(im);
      if (pr?.type === 'knee' && im) {
        const { data: kd } = await supabase.from('knee_implant_details').select('*').eq('implant_id', im.id).maybeSingle();
        setKnee(kd);
      } else if (pr?.type === 'hip' && im) {
        const { data: hd } = await supabase.from('hip_implant_details').select('*').eq('implant_id', im.id).maybeSingle();
        setHip(hd);
      }
      const { data: rx } = await supabase.from('radiographs').select('id, storage_key, kind').eq('procedure_id', procedureId);
      const arr:any[] = [];
      for (const rad of (rx ?? [])) {
        const { data: signed } = await supabase.storage.from('radiographs').createSignedUrl(rad.storage_key, 60*10);
        arr.push({ ...rad, url: signed?.signedUrl });
      }
      setRads(arr);
    })();
  }, [procedureId]);

  if(!proc) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">Implant Details</div>

      <SectionCard title="Surgery">
        <div>Date: {new Date(proc.surgery_date).toLocaleDateString()}</div>
        <div>Side: {proc.side}</div>
        <div>Facility: {proc.facility ?? '-'}</div>
      </SectionCard>

      <SectionCard title="Implant">
        {implant ? (
          <div className="space-y-1">
            <div>Manufacturer: {implant.manufacturer ?? '-'}</div>
            <div>Model: {implant.model ?? '-'}</div>
            {proc.type==='knee' && <div>Design: {implant.design ?? '-'}</div>}
          </div>
        ) : <div className="text-sm text-gray-500">No implant record yet.</div>}
      </SectionCard>

      {proc.type==='knee' && knee && (
        <SectionCard title="Knee Components">
          <div>Femur Size: {knee.femur_size ?? '-'}</div>
          <div>Tibia Size: {knee.tibia_size ?? '-'}</div>
          <div>Polyethylene: {knee.poly_size ?? '-'}</div>
          <div>Patella: {knee.patella_size ?? '-'}</div>
          <div>Fixation (Femur/Tibia/Patella): {knee.fixation_femur ?? '-'}/{knee.fixation_tibia ?? '-'}/{knee.fixation_patella ?? '-'}</div>
        </SectionCard>
      )}

      {proc.type==='hip' && hip && (
        <SectionCard title="Hip Components">
          <div><strong>Cup</strong>: {hip.cup_manufacturer ?? '-'} {hip.cup_model ?? '-'} — Cup {hip.cup_size ?? '-'}, Liner {hip.liner_size ?? '-'}</div>
          <div><strong>Stem</strong>: {hip.stem_manufacturer ?? '-'} {hip.stem_model ?? '-'} — Size {hip.stem_size ?? '-'}, Offset {hip.stem_offset ?? '-'}</div>
          <div><strong>Head</strong>: {hip.head_size ?? '-'} — Length {hip.head_length ?? '-'}</div>
        </SectionCard>
      )}

      <SectionCard title="Radiographs">
        {rads.length === 0 && <div className="text-sm text-gray-500">No images yet.</div>}
        <div className="grid grid-cols-2 gap-2">
          {rads.map(rx => (
            <a key={rx.id} href={rx.url} target="_blank" className="block border rounded-lg overflow-hidden">
              <img src={rx.url} alt={rx.kind} />
            </a>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
