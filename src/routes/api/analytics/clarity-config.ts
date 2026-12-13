import fs from "node:fs";
import path from "node:path";
import { createFileRoute } from "@tanstack/react-router";
import { isAntoineSession } from "@/lib/crm/session";

function getConfigPath(): string {
  const baseDir = process.env.ANALYTICS_DATA_DIR || process.env.HOME || process.cwd();
  return path.join(baseDir, ".xr-clarity-config.json");
}

function readClarityId(): string | null {
  try {
    const filePath = getConfigPath();
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as { clarityId?: string | null };
      if (parsed.clarityId && /^[a-zA-Z0-9]{4,24}$/.test(parsed.clarityId)) {
        return parsed.clarityId;
      }
      return null;
    }
  } catch {
    // ignore read errors
  }
  const envId = process.env.VITE_CLARITY_PROJECT_ID;
  return envId && /^[a-zA-Z0-9]{4,24}$/.test(envId) ? envId : null;
}

export const Route = createFileRoute("/api/analytics/clarity-config")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(
          { ok: true, clarityId: readClarityId() },
          { headers: { "Cache-Control": "public, max-age=60" } },
        );
      },
      POST: async ({ request }) => {
        if (!isAntoineSession(request)) {
          return Response.json(
            { ok: false, error: "Accès strictement réservé à la Direction Générale (Antoine)." },
            { status: 403 },
          );
        }
        try {
          const body = (await request.json()) as { clarityId?: string };
          const clean = typeof body.clarityId === "string" ? body.clarityId.trim() : "";
          if (clean && !/^[a-zA-Z0-9]{4,24}$/.test(clean)) {
            return Response.json(
              { ok: false, error: "Format d'ID Clarity invalide (4 à 24 caractères alphanumériques)." },
              { status: 400 },
            );
          }
          const filePath = getConfigPath();
          fs.writeFileSync(
            filePath,
            JSON.stringify({ clarityId: clean || null, updatedAt: new Date().toISOString() }),
            "utf8",
          );
          return Response.json({ ok: true, clarityId: clean || null });
        } catch {
          return Response.json({ ok: false, error: "Impossible d'enregistrer la configuration Clarity." }, { status: 500 });
        }
      },
    },
  },
});
