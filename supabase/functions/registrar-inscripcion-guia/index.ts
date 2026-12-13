import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_ORIGIN = "https://movidaculturalyholistica-argentina.github.io";
const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
};
function jsonResponse(body: Record<string, unknown>, status: number, origin: string | null) {
  const headers = new Headers({ ...corsHeaders, "Content-Type": "application/json" });
  if (origin === ALLOWED_ORIGIN) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}
function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (origin !== ALLOWED_ORIGIN) return jsonResponse({ error: "Origen no autorizado." }, 403, null);
    return new Response(null, { status: 204, headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
  }
  if (req.method !== "POST") return jsonResponse({ error: "Método no permitido." }, 405, origin);
  if (origin !== ALLOWED_ORIGIN) return jsonResponse({ error: "Origen no autorizado." }, 403, null);
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Se requiere contenido JSON." }, 415, origin);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid");
  } catch {
    return jsonResponse({ error: "El contenido enviado no es válido." }, 400, origin);
  }

  const turnstileToken = clean(body.turnstile_token, 2048);
  const turnstileSecret = Deno.env.get("CLOUDFLARE_TURNSTILE_SECRET_KEY");
  if (!turnstileSecret) {
    console.error("Falta el secreto de verificación Turnstile.");
    return jsonResponse({ error: "La verificación antispam todavía no está configurada. Intentá más tarde." }, 503, origin);
  }
  if (!turnstileToken) return jsonResponse({ error: "Completá la verificación antispam." }, 400, origin);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const verifyData = new FormData();
  verifyData.append("secret", turnstileSecret);
  verifyData.append("response", turnstileToken);
  if (ip) verifyData.append("remoteip", ip);
  let captcha: { success?: boolean; hostname?: string; action?: string; "error-codes"?: string[] };
  try {
    const verifyResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: verifyData,
    });
    if (!verifyResponse.ok) throw new Error("Turnstile verification unavailable");
    captcha = await verifyResponse.json();
  } catch (error) {
    console.error("Error verificando Turnstile:", error);
    return jsonResponse({ error: "No pudimos verificar el control antispam. Intentá nuevamente." }, 503, origin);
  }
  if (!captcha.success || captcha.hostname !== "movidaculturalyholistica-argentina.github.io" ||
      captcha.action !== "guide_signup") {
    return jsonResponse({ error: "La verificación antispam no fue válida. Volvé a intentarlo." }, 403, origin);
  }

  const first_name = clean(body.first_name, 100);
  const last_name = clean(body.last_name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const whatsapp = clean(body.whatsapp, 40);
  const country = clean(body.country, 100) || "Argentina";
  const province = clean(body.province, 100) || "Santa Fe";
  const locality = clean(body.locality, 120);
  const profile_type = clean(body.profile_type, 20);
  const public_name = clean(body.public_name, 160);
  const rawArea = clean(body.area, 30).toLowerCase();
  const areaMap: Record<string, string> = {
    cultural: "Cultural", holistica: "Holística", "holística": "Holística", ambas: "Ambas",
  };
  const area = areaMap[rawArea];
  const disciplines = Array.isArray(body.disciplines)
    ? body.disciplines.map((v) => clean(v, 100)).filter(Boolean).slice(0, 20).join(", ")
    : clean(body.disciplines, 500);
  const description = clean(body.description ?? body.presentation, 2000);
  const website = clean(body.website, 500);
  const instagram = clean(body.instagram, 200);
  const facebook = clean(body.facebook, 200);
  const authorizationAccepted = body.authorization_accepted === true || body.authorization_accepted === "true";
  const privacyAccepted = body.privacy_accepted === true || body.privacy_accepted === "true";

  if (!first_name || !last_name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !whatsapp || !locality || !["person", "space"].includes(profile_type) || !public_name ||
      !area || !disciplines || description.length < 30 || !authorizationAccepted || !privacyAccepted) {
    return jsonResponse({ error: "Completá los datos obligatorios y ambos consentimientos para continuar." }, 400, origin);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) {
    console.error("Faltan variables de entorno de Supabase.");
    return jsonResponse({ error: "El servicio no está configurado. Intentá más tarde." }, 500, origin);
  }
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.from("guide_applications").insert({
    first_name, last_name, email, whatsapp, country, province, locality, profile_type,
    public_name, area, disciplines, description, website: website || null,
    instagram: instagram || null, facebook: facebook || null, plan: "basic",
    payment_status: "not_applicable", application_status: "pending",
    publication_consent: true, privacy_consent: true,
  });
  if (error) {
    console.error("No se pudo registrar la solicitud:", error.message);
    return jsonResponse({ error: "No pudimos guardar la solicitud. Revisá los datos e intentá nuevamente." }, 400, origin);
  }
  return jsonResponse({
    ok: true,
    message: "Solicitud recibida. Quedará pendiente de revisión y aprobación de Movida Cultural y Holística.",
  }, 201, origin);
});
