import React from 'react';
export default function SectionCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="card">
      {title && <div className="section-title">{title}</div>}
      {children}
    </div>
  );
}
