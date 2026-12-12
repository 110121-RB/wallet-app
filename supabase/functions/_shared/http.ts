import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

export const handleOptions = (request: Request) =>
  request.method === "OPTIONS" ? new Response("ok", { headers: corsHeaders }) : null;

export const requireUser = async (request: Request) => {
  const authorization = request.headers.get("Authorization");
  const token = authorization?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("AUTH_REQUIRED");

  const url = Deno.env.get("SUPABASE_URL");
  const key =
    Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !key) throw new Error("SERVER_CONFIG");

  const client = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) throw new Error("AUTH_REQUIRED");
  return data.user;
};

export const toErrorResponse = (error: unknown) => {
  const message = error instanceof Error ? error.message : "Unexpected error";
  if (message === "AUTH_REQUIRED") return json({ error: "Authentication required" }, 401);
  if (message === "SERVER_CONFIG") return json({ error: "Function is not configured" }, 500);
  console.error(error);
  return json({ error: message }, 500);
};
