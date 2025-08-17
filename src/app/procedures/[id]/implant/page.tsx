'use client';
import React, { useEffect, useState } from 'react';
import SectionCard from '@components/SectionCard';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@lib/supabaseClient';

export default function ImplantPage(){
  const r = useRouter();
  const params = useParams<{id:string}>();
  const procedureId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<'knee'|'hip'>('knee');
  const [globalManufacturer, setGlobalManufacturer] = useState('');
  const [globalModel, setGlobalModel] = useState('');
  const [design, setDesign] = useState<'CR'|'PS'|'none'>('CR');

  const [femurSize, setFemurSize] = useState('');
  const [tibiaSize, setTibiaSize] = useState('');
  const [polySize, setPolySize] = useState('');
  const [patellaSize, setPatellaSize] = useState('');
  const [fixFemur, setFixFemur] = useState<'cemented'|'uncemented'|'none'>('cemented');
  const [fixTibia, setFixTibia] = useState<'cemented'|'uncemented'|'none'>('cemented');
  const [fixPatella, setFixPatella] = useState<'cemented'|'uncemented'|'none'>('cemented');

  const [cupMfr, setCupMfr] = useState('');
  const [cupModel, setCupModel] = useState('');
  const [cupSize, setCupSize] = useState('');
  const [linerSize, setLinerSize] = useState('');
  const [stemMfr, setStemMfr] = useState('');
  const [stemModel, setStemModel] = useState('');
  const [stemSize, setStemSize] = useState('');
  const [stemOffset, setStemOffset] = useState<'standard'|'high'|'coxa vara'>('standard');
  const [headSize, setHeadSize] = useState('');
  const [headLength, setHeadLength] = useState('');

  useEffect(() => {
    (async () => {
      const { data: proc } = await supabase.from('procedures').select('type').eq('id', procedureId).single();
      if(!proc){ r.replace('/dashboard'); return; }
      setType(proc.type);
      setLoading(false);
    })();
  }, [procedureId]);

  async function saveRecord(goUpload:boolean){
    const { data: impl, error: errImpl } = await supabase.from('implants').insert({
      procedure_id: procedureId, manufacturer: globalManufacturer, model: globalModel, design: (type==='knee'?design:null)
    }).select('id').single();
    if(errImpl || !impl){ alert(errImpl?.message || 'Insert failed'); return; }
    if(type==='knee'){
      await supabase.from('knee_implant_details').insert({
        implant_id: impl.id, femur_size: femurSize, tibia_size: tibiaSize, poly_size: polySize,
        patella_size: patellaSize, fixation_femur: fixFemur, fixation_tibia: fixTibia, fixation_patella: fixPatella
      });
    }else{
      await supabase.from('hip_implant_details').insert({
        implant_id: impl.id,
        cup_manufacturer: cupMfr, cup_model: cupModel, cup_size: cupSize, liner_size: linerSize,
        stem_manufacturer: stemMfr, stem_model: stemModel, stem_size: stemSize, stem_offset: stemOffset,
        head_size: headSize, head_length: headLength
      });
    }
    if(goUpload){ r.push(`/procedures/${procedureId}/upload`); } else { r.push('/dashboard'); }
  }

  if(loading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <SectionCard title="Implant (Global)">
        <div className="label">Manufacturer</div>
        <input className="input" value={globalManufacturer} onChange={e=>setGlobalManufacturer(e.target.value)} />
        <div className="row mt-2">
          <div>
            <div className="label">Model</div>
            <input className="input" value={globalModel} onChange={e=>setGlobalModel(e.target.value)} />
          </div>
          {type==='knee' && (
            <div>
              <div className="label">Design</div>
              <select className="input" value={design} onChange={e=>setDesign(e.target.value as any)}>
                <option value="CR">CR</option>
                <option value="PS">PS</option>
              </select>
            </div>
          )}
        </div>
      </SectionCard>

      {type==='knee' ? (
        <>
          <SectionCard title="Femur">
            <div className="label">Femur Size</div>
            <input className="input" value={femurSize} onChange={e=>setFemurSize(e.target.value)} />
            <div className="label mt-2">Fixation</div>
            <select className="input" value={fixFemur} onChange={e=>setFixFemur(e.target.value as any)}>
              <option value="cemented">Cemented</option>
              <option value="uncemented">Uncemented</option>
            </select>
          </SectionCard>
          <SectionCard title="Tibia">
            <div className="label">Tibia Size</div>
            <input className="input" value={tibiaSize} onChange={e=>setTibiaSize(e.target.value)} />
            <div className="label mt-2">Fixation</div>
            <select className="input" value={fixTibia} onChange={e=>setFixTibia(e.target.value as any)}>
              <option value="cemented">Cemented</option>
              <option value="uncemented">Uncemented</option>
            </select>
          </SectionCard>
          <SectionCard title="Polyethylene">
            <div className="label">Polyethylene Size</div>
            <input className="input" value={polySize} onChange={e=>setPolySize(e.target.value)} />
          </SectionCard>
          <SectionCard title="Patella (if resurfaced)">
            <div className="label">Patella Size</div>
            <input className="input" value={patellaSize} onChange={e=>setPatellaSize(e.target.value)} placeholder="e.g., 32 mm or Not Resurfaced" />
            <div className="label mt-2">Fixation</div>
            <select className="input" value={fixPatella} onChange={e=>setFixPatella(e.target.value as any)}>
              <option value="cemented">Cemented</option>
              <option value="uncemented">Uncemented</option>
            </select>
          </SectionCard>
        </>
      ):(
        <>
          <SectionCard title="Cup">
            <div className="label">Manufacturer (Cup)</div>
            <input className="input" value={cupMfr} onChange={e=>setCupMfr(e.target.value)} />
            <div className="label mt-2">Model (Cup)</div>
            <input className="input" value={cupModel} onChange={e=>setCupModel(e.target.value)} />
            <div className="row mt-2">
              <div>
                <div className="label">Cup Size</div>
                <input className="input" value={cupSize} onChange={e=>setCupSize(e.target.value)} />
              </div>
              <div>
                <div className="label">Liner Size</div>
                <input className="input" value={linerSize} onChange={e=>setLinerSize(e.target.value)} />
              </div>
            </div>
          </SectionCard>
          <SectionCard title="Stem">
            <div className="label">Manufacturer (Stem)</div>
            <input className="input" value={stemMfr} onChange={e=>setStemMfr(e.target.value)} />
            <div className="label mt-2">Model (Stem)</div>
            <input className="input" value={stemModel} onChange={e=>setStemModel(e.target.value)} />
            <div className="row mt-2">
              <div>
                <div className="label">Stem Size</div>
                <input className="input" value={stemSize} onChange={e=>setStemSize(e.target.value)} />
              </div>
              <div>
                <div className="label">Offset</div>
                <select className="input" value={stemOffset} onChange={e=>setStemOffset(e.target.value as any)}>
                  <option value="standard">Standard</option>
                  <option value="high">High</option>
                  <option value="coxa vara">Coxa Vara</option>
                </select>
              </div>
            </div>
            <div className="row mt-2">
              <div>
                <div className="label">Head Size</div>
                <input className="input" value={headSize} onChange={e=>setHeadSize(e.target.value)} />
              </div>
              <div>
                <div className="label">Head Length</div>
                <input className="input" value={headLength} onChange={e=>setHeadLength(e.target.value)} />
              </div>
            </div>
          </SectionCard>
        </>
      )}

      <div className="row mt-4">
        <button className="btn" onClick={()=>saveRecord(false)}>Save Record</button>
        <button className="btn-secondary" onClick={()=>saveRecord(true)}>Save & Add X-rays</button>
      </div>
    </div>
  );
}
