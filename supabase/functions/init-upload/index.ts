import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return new Response("Unauthorized", { status: 401 });
  const jwt = authHeader.replace("Bearer ", "");
  const { data: userRes } = await supabase.auth.getUser(jwt);
  const actorId = userRes.user?.id;
  if (!actorId) return new Response("Unauthorized", { status: 401 });

  const { procedureId, kind } = await req.json();
  if (!procedureId || !['AP','Lateral','Other'].includes(kind)) {
    return new Response("Bad Request", { status: 400 });
  }

  const { data: proc } = await supabase
    .from('procedures').select('surgeon_id').eq('id', procedureId).single();
  if (!proc || proc.surgeon_id !== actorId) return new Response("Forbidden", { status: 403 });

  const fileKey = `radiographs/${procedureId}/${kind}-${crypto.randomUUID()}.jpg`;

  const { data: signed, error: signErr } = await supabase
    .storage.from('radiographs').createSignedUploadUrl(fileKey);
  if (signErr) return new Response(signErr.message, { status: 500 });

  await supabase.from('radiographs').insert({
    procedure_id: procedureId,
    kind,
    storage_key: fileKey,
    uploaded_by: actorId
  });

  await supabase.from('audit_logs').insert({
    actor_id: actorId,
    action: 'init_upload',
    entity_type: 'procedure',
    entity_id: procedureId,
    meta: { kind, fileKey }
  });

  return new Response(JSON.stringify({ fileKey, signedUrl: signed.signedUrl, token: signed.token, expiresIn: 300 }), {
    headers: { "Content-Type": "application/json" }
  });
});
