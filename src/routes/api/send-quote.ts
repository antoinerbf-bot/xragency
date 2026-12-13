import { createFileRoute } from "@tanstack/react-router";
import { Resend } from "resend";
import { recordLeadFromWebsite } from "@/lib/crm-store";
import { pushWebsiteLeadToCrm } from "./crm-sync";
import { isSmtpConfigured, sendSmtpMail } from "@/lib/mail/smtpMailer";

export const Route = createFileRoute("/api/send-quote")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            email?: string;
            name?: string;
            pdfBase64?: string;
            quoteNumber?: string;
            whatsapp?: string;
            company?: string;
            website?: string;
            totalEur?: number;
            servicesSummary?: string;
          };
          const email = body.email?.trim();
          const pdfBase64 = body.pdfBase64?.trim();
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !pdfBase64) {
            return Response.json({ error: "Email et PDF requis." }, { status: 400 });
          }
          if (pdfBase64.length > 12000000) {
            return Response.json({ error: "PDF trop volumineux." }, { status: 413 });
          }

          const leadName = body.name?.trim() || body.company?.trim() || email.split("@")[0];
          const company = body.company?.trim() || "";
          const phone = body.whatsapp?.trim() || "";
          const website = body.website?.trim() || "";
          const quoteRef = body.quoteNumber?.trim() || "Devis XR";
          const summary = body.servicesSummary?.trim() || `Devis PDF généré (${quoteRef})`;

          // 1. Enregistrement systématique du prospect dans le CRM (/crm)
          recordLeadFromWebsite({
            name: leadName,
            email,
            phone,
            company,
            website,
            need: summary,
            message: `Devis PDF généré depuis le configurateur (${quoteRef}).`,
            source: "Devis PDF Site Web",
          });

          await pushWebsiteLeadToCrm({
            name: leadName,
            email,
            phone,
            company,
            website,
            need: summary,
            message: `Devis PDF généré (${quoteRef}) · Site: ${website || "non renseigné"} · WhatsApp: ${phone || "non renseigné"}`,
            source: "Devis PDF Configurateur",
            serviceId: "websites",
            valueEur: typeof body.totalEur === "number" && body.totalEur > 0 ? body.totalEur : 990,
          }).catch(() => {});

          // 2. Envoi email : 100 % o2switch SMTP prioritaire, fallback Resend si configuré
          const subject = `Votre devis définitif XRAGENCY${body.quoteNumber ? ` · ${body.quoteNumber}` : ""}`;
          const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#111"><h2>Votre devis XR Agency</h2><p>Bonjour ${body.name || ""},</p><p>Votre devis définitif XRAGENCY est joint à cet e-mail.</p><p><strong>Entreprise :</strong> ${body.company || "—"}<br/><strong>Site :</strong> ${body.website || "—"}</p><p>Contact : ${body.whatsapp || "non renseigné"}</p><p>Merci pour votre confiance.<br/>XR Agency</p></div>`;
          const pdfFilename = `${body.quoteNumber || "devis-xragency"}.pdf`;

          if (isSmtpConfigured()) {
            const smtpRes = await sendSmtpMail({
              to: [email],
              bcc: ["contact.xragency@gmail.com"],
              subject,
              html,
              attachments: [{ filename: pdfFilename, contentBase64: pdfBase64, contentType: "application/pdf" }],
            });
            if (smtpRes.ok) {
              return Response.json({ ok: true, crmSaved: true, emailSent: true, provider: "o2switch_smtp", id: smtpRes.messageId });
            }
            return Response.json({ ok: true, crmSaved: true, emailSent: false, provider: "o2switch_smtp", warning: smtpRes.error });
          }

          if (!process.env.RESEND_API_KEY) {
            return Response.json({ ok: true, crmSaved: true, emailSent: false });
          }

          const resend = new Resend(process.env.RESEND_API_KEY);
          const from = process.env.RESEND_FROM_EMAIL || "XR Agency <onboarding@resend.dev>";
          const { data, error } = await resend.emails.send({
            from,
            to: [email],
            bcc: ["contact.xragency@gmail.com"],
            subject,
            html,
            attachments: [{ content: pdfBase64, filename: pdfFilename }],
          });
          if (error) {
            return Response.json({ ok: true, crmSaved: true, emailSent: false, warning: error.message });
          }
          return Response.json({ ok: true, crmSaved: true, emailSent: true, provider: "resend", id: data?.id });
        } catch (error) {
          return Response.json(
            { error: error instanceof Error ? error.message : "Erreur lors de l'envoi." },
            { status: 500 },
          );
        }
      },
    },
  },
});
