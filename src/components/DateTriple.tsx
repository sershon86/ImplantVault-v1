'use client';
import React from 'react';

export default function DateTriple({ value, onChange }:{ value?: {mm?:string, dd?:string, yyyy?:string}, onChange:(v:{mm:string,dd:string,yyyy:string})=>void }){
  const v = { mm: value?.mm ?? '', dd: value?.dd ?? '', yyyy: value?.yyyy ?? '' };
  return (
    <div className="row">
      <input className="input" placeholder="MM" maxLength={2} value={v.mm} onChange={e=>onChange({ ...v, mm:e.target.value })} />
      <input className="input" placeholder="DD" maxLength={2} value={v.dd} onChange={e=>onChange({ ...v, dd:e.target.value })} />
      <input className="input" placeholder="YYYY" maxLength={4} value={v.yyyy} onChange={e=>onChange({ ...v, yyyy:e.target.value })} />
    </div>
  );
}
