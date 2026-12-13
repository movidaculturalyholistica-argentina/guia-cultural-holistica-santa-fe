import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://movidaculturalyholistica-argentina.github.io",
]);

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
};

function jsonResponse(body: Record<string, unknown>, status: number, origin: string | null) {
  const headers = new Headers({ ...corsHeaders, "Content-Type": "application/json" });
  if (origin && allowedOrigins.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  if (req.method === "OPTIONS") {
    if (!origin || !allowedOrigins.has(origin)) {
      return jsonResponse({ error: "Origen no autorizado." }, 403, null);
    }
    return new Response(null, { status: 204, headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Método no permitido." }, 405, origin);
  }

  if (!origin || !allowedOrigins.has(origin)) {
    return jsonResponse({ error: "Origen no autorizado." }, 403, null);
  }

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
    cultural: "Cultural",
    holistica: "Holística",
    "holística": "Holística",
    ambas: "Ambas",
  };
  const area = areaMap[rawArea];
  const disciplines = Array.isArray(body.disciplines)
    ? body.disciplines.map((v) => clean(v, 100)).filter(Boolean).slice(0, 20).join(", ")
    : clean(body.disciplines, 500);
  const description = clean(body.description ?? body.presentation, 2000);
  const website = clean(body.website, 500);
  const instagram = clean(body.instagram, 200);
  const facebook = clean(body.facebook, 200);
  const authorizationAccepted = body.authorization_accepted === true ||
    body.authorization_accepted === "true";

  if (!first_name || !last_name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !whatsapp || !locality || !["person", "space"].includes(profile_type) ||
      !public_name || !area || !disciplines || description.length < 30 ||
      !authorizationAccepted) {
    return jsonResponse({ error: "Faltan datos obligatorios o la autorización de publicación." }, 400, origin);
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
    first_name,
    last_name,
    email,
    whatsapp,
    country,
    province,
    locality,
    profile_type,
    public_name,
    area,
    disciplines,
    description,
    website: website || null,
    instagram: instagram || null,
    facebook: facebook || null,
    plan: "basic",
    payment_status: "not_applicable",
    application_status: "pending",
    publication_consent: true,
    privacy_consent: false,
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
