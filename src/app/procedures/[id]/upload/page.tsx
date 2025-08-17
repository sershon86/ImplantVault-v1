'use client';
import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import XrayUpload from '@components/XrayUpload';

export default function UploadPage(){
  const params = useParams<{id:string}>();
  const r = useRouter();
  const procedureId = params.id as string;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="section-title">Upload Radiographs (optional)</div>
        <XrayUpload procedureId={procedureId} />
      </div>
      <div className="row">
        <button className="btn-secondary" onClick={()=>r.push('/dashboard')}>Finish without X-rays</button>
        <button className="btn" onClick={()=>r.push('/dashboard')}>Save & Finish</button>
      </div>
    </div>
  );
}
