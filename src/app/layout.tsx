import './globals.css';
import React from 'react';

export const metadata = {
  title: 'ImplantVault',
  description: 'Starter app with Supabase',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="header">ImplantVault</div>
        <div className="container p-4 pb-24">{children}</div>
        <div className="footer">
          <div className="footer-inner">
            <div className="text-xs text-gray-500">Starter • Next.js + Supabase</div>
          </div>
        </div>
      </body>
    </html>
  );
}
