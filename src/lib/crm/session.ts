import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "xr_crm_session";

function getSecret() {
  return (
    process.env.CRM_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "xr-agency-crm-local-hmac-key-2026"
  );
}

export function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function signSession(memberId: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${memberId}.${exp}`;
  const sig = createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  if (!match) return null;
  const parts = decodeURIComponent(match[1]).split(".");
  if (parts.length !== 3) return null;
  const [memberId, expStr, sig] = parts;
  if (Number(expStr) < Date.now()) return null;
  const expected = createHmac("sha256", getSecret()).update(`${memberId}.${expStr}`).digest("hex");
  if (!safeCompare(sig, expected)) return null;
  return memberId;
}

/**
 * Vérifie strictement que la requête provient de la session authentifiée d'Antoine (Direction Générale).
 */
export function isAntoineSession(request: Request): boolean {
  const memberId = verifySessionCookie(request.headers.get("cookie"));
  return memberId === "antoine";
}
