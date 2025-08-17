'use client';
import React, { useState } from 'react';
import SectionCard from '@components/SectionCard';
import DateTriple from '@components/DateTriple';
import { supabase } from '@lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function NewPatientPage(){
  const r = useRouter();
  const [ln, setLn] = useState('');
  const [fn, setFn] = useState('');
  const [dob, setDob] = useState<{mm:string,dd:string,yyyy:string}>({mm:'',dd:'',yyyy:''});
  const [msg, setMsg] = useState('');

  async function save(){
    const { data: user } = await supabase.auth.getUser();
    if(!user.user){ r.replace('/login'); return; }
    const d = `${dob.yyyy}-${dob.mm.padStart(2,'0')}-${dob.dd.padStart(2,'0')}`;
    const { error } = await supabase.from('patients').insert({ first_name: fn, last_name: ln, dob: d, created_by: user.user.id });
    setMsg(error ? error.message : 'Saved ✓');
    if(!error) r.push('/dashboard');
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Add Patient">
        <div className="label">Last Name</div>
        <input className="input" value={ln} onChange={e=>setLn(e.target.value)} />
        <div className="label mt-3">First Name</div>
        <input className="input" value={fn} onChange={e=>setFn(e.target.value)} />
        <div className="label mt-3">Date of Birth</div>
        <DateTriple value={dob} onChange={setDob} />
      </SectionCard>
      {msg && <div className="text-sm text-gray-600">{msg}</div>}
      <button className="btn" onClick={save}>Save Patient</button>
    </div>
  );
}
