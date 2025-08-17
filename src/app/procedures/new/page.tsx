'use client';
import React, { useState } from 'react';
import SectionCard from '@components/SectionCard';
import DateTriple from '@components/DateTriple';
import { supabase } from '@lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function NewProcedurePage(){
  const r = useRouter();
  const [patientId, setPatientId] = useState('');
  const [type, setType] = useState<'knee'|'hip'>('knee');
  const [side, setSide] = useState<'left'|'right'>('right');
  const [facility, setFacility] = useState('');
  const [surgDate, setSurgDate] = useState<{mm:string,dd:string,yyyy:string}>({mm:'',dd:'',yyyy:''});
  const [msg, setMsg] = useState('');

  async function createProcedure(){
    const { data: user } = await supabase.auth.getUser();
    if(!user.user){ r.replace('/login'); return; }
    const d = `${surgDate.yyyy}-${surgDate.mm.padStart(2,'0')}-${surgDate.dd.padStart(2,'0')}`;
    const { data, error } = await supabase.from('procedures').insert({
      patient_id: patientId, surgeon_id: user.user.id, facility, side, type, surgery_date: d
    }).select('id').single();
    if(error){ setMsg(error.message); return; }
    r.push(`/procedures/${data.id}/implant`);
  }

  return (
    <div className="space-y-4">
      <SectionCard title="New Procedure">
        <div className="label">Patient Id (paste for MVP)</div>
        <input className="input" value={patientId} onChange={e=>setPatientId(e.target.value)} placeholder="uuid..." />
        <div className="row mt-2">
          <div>
            <div className="label">Type</div>
            <select className="input" value={type} onChange={e=>setType(e.target.value as any)}>
              <option value="knee">Knee</option>
              <option value="hip">Hip</option>
            </select>
          </div>
          <div>
            <div className="label">Side</div>
            <select className="input" value={side} onChange={e=>setSide(e.target.value as any)}>
              <option value="left">Left</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>
        <div className="label mt-3">Surgery Date</div>
        <DateTriple value={surgDate} onChange={setSurgDate} />
        <div className="label mt-3">Facility</div>
        <input className="input" value={facility} onChange={e=>setFacility(e.target.value)} placeholder="Anderson Clinic..." />
      </SectionCard>
      {msg && <div className="text-sm text-gray-600">{msg}</div>}
      <button className="btn" onClick={createProcedure}>Create & Continue</button>
    </div>
  );
}
