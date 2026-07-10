// supabase/functions/send-notification — the ONLY sender (§11).
// Service role lives here (trusted tier, §6); every send is:
//   1. permission-checked (sender must hold the right to notify this kind)
//   2. preference-gated (notification_preferences row must allow the kind)
//   3. fanned out via Expo push API to the user's registered tokens
// deno-lint-ignore-file no-explicit-any
import { createClient } from 'npm:@supabase/supabase-js@2';

const KIND_PERMISSION: Record<string, string | null> = {
  announcement: 'announcements.manage',
  director_message: 'announcements.manage',
  new_resource: 'resources.upload',
  event_reminder: null,   // system-scheduled
  mention: null,          // triggered by member activity
  comment_reply: null,
  birthday: null,
  download_complete: null,
};

Deno.serve(async (req) => {
  const auth = req.headers.get('Authorization') ?? '';
  const { kind, userIds, title, body, path } = await req.json();

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // 1. permission check — resolve the CALLER from their JWT, never trust input
  const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: userData } = await caller.auth.getUser();
  if (!userData?.user) return new Response('unauthorized', { status: 401 });
  const needed = KIND_PERMISSION[kind as string];
  if (needed) {
    const { data: allowed } = await admin.rpc('fn_has_permission', {
      uid: userData.user.id, perm: needed,
    });
    if (!allowed) return new Response('forbidden', { status: 403 });
  }

  // 2. preference gate per recipient
  const { data: prefs } = await admin
    .from('notification_preferences')
    .select('user_id, enabled')
    .eq('kind', kind).eq('channel', 'push')
    .in('user_id', userIds);
  const blocked = new Set((prefs ?? []).filter((p: any) => !p.enabled).map((p: any) => p.user_id));
  const allowedIds = (userIds as string[]).filter((id) => !blocked.has(id));
  if (!allowedIds.length) return Response.json({ sent: 0, blocked: blocked.size });

  // 3. fan out to tokens
  const { data: tokens } = await admin
    .from('push_tokens').select('token').in('user_id', allowedIds);
  const messages = (tokens ?? []).map((t: any) => ({
    to: t.token, title, body, data: { path }, sound: 'default',
  }));
  if (messages.length) {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(messages),
    });
  }
  // audit trail (§10)
  await admin.from('notifications').insert(
    allowedIds.map((uid) => ({ user_id: uid, kind, title, body, entity_type: null })),
  );
  return Response.json({ sent: messages.length, blocked: blocked.size });
});
