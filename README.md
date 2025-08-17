# ImplantVault — Supabase Starter (Next.js) — v3

**New in v3**
- **Patient linking** (`patient_access` table) so patients can view their own implants & x‑rays.
- Patient portal pages:
  - `/my/implants` — lists linked procedures with thumbnail previews.
  - `/my/implants/[procedureId]` — full details + clickable thumbnails.
- Storage policy extended so patients can read their own radiographs.
- Middleware guards `/my/*` routes.

## Upgrade steps from v2
1) In Supabase SQL editor, run:
   - `supabase/sql/patient_linking.sql`
2) In Storage, ensure bucket `radiographs` is **private**, then run:
   - `supabase/sql/storage_patient_policy.sql`
3) (If not already) deploy the edge function:
   ```bash
   supabase functions deploy init-upload
   ```

## How to link a patient to a portal user
- Have the patient create an account via `/login` (email+password).
- In Supabase SQL or via an admin UI, insert a link:
  ```sql
  insert into public.patient_access (patient_id, user_id, role)
  values ('<PATIENT_UUID>', '<USER_UUID>', 'owner');
  ```
- The patient will immediately see their procedures at `/my/implants`.

## Run locally
```bash
npm install
npm run dev
```
Set `.env.local` with your project keys as in v2.

> HIPAA: For production PHI, ensure BAAs and compliant hosting posture. v3 keeps all radiographs in a **private** bucket and uses RLS-backed signed URLs for viewing.
