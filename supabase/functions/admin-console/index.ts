import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: corsHeaders });
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
const secretKeys = secretKeysRaw ? JSON.parse(secretKeysRaw) : {};
const secretKey = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const admin = secretKey ? createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!admin) return json({ error: "Server admin key is not configured. Add a Supabase secret key to Edge Function secrets." }, 503);
  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Authentication required" }, 401);

  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);
  const callerId = authData.user.id;
  const { data: adminRecord, error: adminError } = await admin.from("platform_admins").select("user_id").eq("user_id", callerId).maybeSingle();
  if (adminError) return json({ error: "Could not verify administrator access" }, 500);
  if (!adminRecord) return json({ error: "Platform administrator access required" }, 403);

  let body: { action?: string; page?: number; targetUserId?: string; enabled?: boolean };
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const action = body.action;

  if (action === "list_users") {
    const page = Math.max(1, Math.min(1000, Number(body.page) || 1));
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 50 });
    if (error) return json({ error: "Could not load users" }, 500);
    const ids = data.users.map(u => u.id);
    const [{ data: profiles }, { data: moderators }] = await Promise.all([
      admin.from("profiles").select("id,username,display_name,created_at").in("id", ids),
      admin.from("community_moderators").select("user_id").in("user_id", ids),
    ]);
    const profileMap = new Map((profiles || []).map(p => [p.id, p]));
    const modSet = new Set((moderators || []).map(m => m.user_id));
    return json({ users: data.users.map(u => {
      const p = profileMap.get(u.id);
      return { id: u.id, email: u.email || null, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at, email_confirmed: Boolean(u.email_confirmed_at), username: p?.username || null, display_name: p?.display_name || null, moderator: modSet.has(u.id) };
    }), page, lastPage: data.lastPage ?? null });
  }

  if (action === "set_moderator") {
    if (!body.targetUserId || typeof body.enabled !== "boolean") return json({ error: "targetUserId and enabled are required" }, 400);
    if (body.targetUserId === callerId && !body.enabled) return json({ error: "You cannot remove your own platform administrator access here." }, 400);
    if (body.enabled) {
      const { error } = await admin.from("community_moderators").upsert({ user_id: body.targetUserId }, { onConflict: "user_id", ignoreDuplicates: true });
      if (error) return json({ error: "Could not add moderator" }, 500);
    } else {
      const { error } = await admin.from("community_moderators").delete().eq("user_id", body.targetUserId);
      if (error) return json({ error: "Could not remove moderator" }, 500);
    }
    return json({ ok: true, targetUserId: body.targetUserId, moderator: body.enabled });
  }

  if (action === "list_licenses") {
    const { data, error } = await admin.from("licenses").select("id,user_id,plan,status,provider,starts_at,ends_at,created_at").order("created_at", { ascending: false }).limit(200);
    if (error) return json({ error: "Could not load license records" }, 500);
    return json({ licenses: data || [] });
  }

  return json({ error: "Unsupported action" }, 400);
});