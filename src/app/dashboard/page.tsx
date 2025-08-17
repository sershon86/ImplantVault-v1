'use client';
import React, { useEffect, useState } from 'react';
import SectionCard from '@components/SectionCard';
import { supabase } from '@lib/supabaseClient';
import { useRouter } from 'next/navigation';

type Patient = { id: string; first_name: string; last_name: string; dob: string };

export default function Dashboard(){
  const r = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);

  useEffect(() => {
    (async () => {
      const { data: user } = await supabase.auth.getUser();
      if(!user.user){ r.replace('/login'); return; }
      const { data } = await supabase.from('patients').select('id, first_name, last_name, dob').order('created_at', { ascending:false });
      setPatients(data ?? []);
    })();
  }, []);

  return (
    <div className="space-y-4">
      <SectionCard title="Quick Actions">
        <div className="row">
          <button className="btn-secondary" onClick={()=>r.push('/patients/new')}>+ Add Patient</button>
          <button className="btn-secondary" onClick={()=>r.push('/procedures/new')}>+ New Procedure</button>
        </div>
      </SectionCard>
      <SectionCard title="Patients">
        <div className="space-y-2">
          {patients.map(p => (
            <div key={p.id} className="flex items-center justify-between border-b last:border-0 pb-2">
              <div>{p.last_name}, {p.first_name} — {new Date(p.dob).toLocaleDateString()}</div>
            </div>
          ))}
          {patients.length===0 && <div className="text-sm text-gray-500">No patients yet.</div>}
        </div>
      </SectionCard>
    </div>
  );
}
