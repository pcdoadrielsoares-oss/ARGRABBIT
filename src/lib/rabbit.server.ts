import { useSession as getServerSession, setResponseHeader } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export async function adminSession() {
  setResponseHeader("Cache-Control", "no-store");
  const password = process.env["ADMIN_SESSION_SECRET"];
  if (!password) throw new Error("A proteção administrativa não está configurada.");
  return getServerSession<{ admin?: boolean }>({
    password,
    name: "rabbit-admin",
    maxAge: 3600,
    cookie: { httpOnly: true, secure: true, sameSite: "none", path: "/" },
  });
}
export async function requireAdmin() {
  const session = await adminSession();
  if (!session.data.admin) throw new Error("Entre no painel administrativo.");
}
export function passwordMatches(input: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected) throw new Error("A senha administrativa não está configurada.");
  return timingSafeEqual(
    createHash("sha256").update(input).digest(),
    createHash("sha256").update(expected).digest(),
  );
}
export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}
