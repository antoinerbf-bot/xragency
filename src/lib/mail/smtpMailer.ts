import tls from "node:tls";
import crypto from "node:crypto";

export interface SmtpAttachment {
  filename: string;
  contentBase64: string;
  contentType?: string;
}

export interface SendMailOptions {
  to: string[];
  bcc?: string[];
  replyTo?: string;
  subject: string;
  html: string;
  attachments?: SmtpAttachment[];
}

export interface SendMailResult {
  ok: boolean;
  provider: "o2switch_smtp" | "none";
  messageId?: string;
  error?: string;
}

function encodeHeaderUtf8(value: string): string {
  if (/^[\x20-\x7E]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function foldBase64(b64: string): string {
  return b64.replace(/\s+/g, "").replace(/(.{76})/g, "$1\r\n");
}

function dotStuff(data: string): string {
  return data.replace(/\r?\n/g, "\r\n").replace(/(^|\r\n)\./g, "$1..");
}

function extractEmail(address: string): string {
  const m = address.match(/<([^>]+)>/);
  return (m ? m[1] : address).trim();
}

function buildMimeMessage(opts: {
  fromHeader: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
  attachments?: SmtpAttachment[];
  messageId: string;
}): string {
  const headers: string[] = [
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${opts.messageId}`,
    `From: ${opts.fromHeader}`,
    `To: ${opts.to.join(", ")}`,
    `Subject: ${encodeHeaderUtf8(opts.subject)}`,
    `MIME-Version: 1.0`,
  ];
  if (opts.replyTo) {
    headers.push(`Reply-To: ${opts.replyTo}`);
  }

  const hasAttachments = Array.isArray(opts.attachments) && opts.attachments.length > 0;
  if (!hasAttachments) {
    headers.push(`Content-Type: text/html; charset="UTF-8"`);
    headers.push(`Content-Transfer-Encoding: base64`);
    return `${headers.join("\r\n")}\r\n\r\n${foldBase64(Buffer.from(opts.html, "utf8").toString("base64"))}\r\n`;
  }

  const boundary = `----XRBoundary_${crypto.randomBytes(12).toString("hex")}`;
  headers.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);

  const parts: string[] = [];
  parts.push(
    `--${boundary}\r\n` +
      `Content-Type: text/html; charset="UTF-8"\r\n` +
      `Content-Transfer-Encoding: base64\r\n\r\n` +
      foldBase64(Buffer.from(opts.html, "utf8").toString("base64")),
  );

  for (const att of opts.attachments || []) {
    const safeName = att.filename.replace(/["\r\n]/g, "_");
    parts.push(
      `--${boundary}\r\n` +
        `Content-Type: ${att.contentType || "application/pdf"}; name="${safeName}"\r\n` +
        `Content-Disposition: attachment; filename="${safeName}"\r\n` +
        `Content-Transfer-Encoding: base64\r\n\r\n` +
        foldBase64(att.contentBase64),
    );
  }

  parts.push(`--${boundary}--\r\n`);
  return `${headers.join("\r\n")}\r\n\r\n${parts.join("\r\n")}`;
}

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendSmtpMail(options: SendMailOptions): Promise<SendMailResult> {
  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const user = (process.env.SMTP_USER || "").trim();
  const pass = process.env.SMTP_PASS || "";
  const fromHeader = (process.env.SMTP_FROM || `XR Agency <${user}>`).trim();

  if (!host || !user || !pass) {
    return { ok: false, provider: "none", error: "SMTP_HOST/SMTP_USER/SMTP_PASS non configurés." };
  }

  const fromAddr = extractEmail(fromHeader);
  const allRecipients = Array.from(
    new Set([...options.to, ...(options.bcc || [])].map(extractEmail).filter(Boolean)),
  );
  if (allRecipients.length === 0) {
    return { ok: false, provider: "o2switch_smtp", error: "Aucun destinataire." };
  }

  const domain = fromAddr.split("@")[1] || "xragencyai.com";
  const messageId = `<${crypto.randomBytes(10).toString("hex")}.${Date.now()}@${domain}>`;
  const mime = buildMimeMessage({
    fromHeader,
    to: options.to,
    replyTo: options.replyTo,
    subject: options.subject,
    html: options.html,
    attachments: options.attachments,
    messageId,
  });

  return new Promise<SendMailResult>((resolve) => {
    let settled = false;
    const finish = (res: SendMailResult) => {
      if (settled) return;
      settled = true;
      try {
        socket.destroy();
      } catch {
        // ignore
      }
      resolve(res);
    };

    const socket = tls.connect(
      { host, port, servername: host, rejectUnauthorized: true },
      () => {},
    );
    socket.setTimeout(15_000, () => finish({ ok: false, provider: "o2switch_smtp", error: "Timeout SMTP (15s)" }));
    socket.on("error", (err) => finish({ ok: false, provider: "o2switch_smtp", error: err.message }));

    let buffer = "";
    let step = 0;
    let rcptIdx = 0;

    const sendLine = (line: string) => {
      socket.write(`${line}\r\n`);
    };

    const handleReply = (code: number, fullLine: string) => {
      if (step === 0) {
        if (code !== 220) return finish({ ok: false, provider: "o2switch_smtp", error: `Greeting: ${fullLine}` });
        step = 1;
        sendLine(`EHLO ${domain}`);
      } else if (step === 1) {
        if (code !== 250) return finish({ ok: false, provider: "o2switch_smtp", error: `EHLO: ${fullLine}` });
        step = 2;
        sendLine("AUTH LOGIN");
      } else if (step === 2) {
        if (code !== 334) return finish({ ok: false, provider: "o2switch_smtp", error: `AUTH: ${fullLine}` });
        step = 3;
        sendLine(Buffer.from(user, "utf8").toString("base64"));
      } else if (step === 3) {
        if (code !== 334) return finish({ ok: false, provider: "o2switch_smtp", error: `USER: ${fullLine}` });
        step = 4;
        sendLine(Buffer.from(pass, "utf8").toString("base64"));
      } else if (step === 4) {
        if (code !== 235) return finish({ ok: false, provider: "o2switch_smtp", error: `Auth refusée: ${fullLine}` });
        step = 5;
        sendLine(`MAIL FROM:<${fromAddr}>`);
      } else if (step === 5) {
        if (code !== 250) return finish({ ok: false, provider: "o2switch_smtp", error: `MAIL FROM: ${fullLine}` });
        step = 6;
        rcptIdx = 0;
        sendLine(`RCPT TO:<${allRecipients[rcptIdx]}>`);
      } else if (step === 6) {
        if (code !== 250 && code !== 251) {
          return finish({ ok: false, provider: "o2switch_smtp", error: `RCPT TO: ${fullLine}` });
        }
        rcptIdx += 1;
        if (rcptIdx < allRecipients.length) {
          sendLine(`RCPT TO:<${allRecipients[rcptIdx]}>`);
        } else {
          step = 7;
          sendLine("DATA");
        }
      } else if (step === 7) {
        if (code !== 354) return finish({ ok: false, provider: "o2switch_smtp", error: `DATA: ${fullLine}` });
        step = 8;
        socket.write(`${dotStuff(mime)}\r\n.\r\n`);
      } else if (step === 8) {
        if (code !== 250) return finish({ ok: false, provider: "o2switch_smtp", error: `SEND: ${fullLine}` });
        step = 9;
        sendLine("QUIT");
        finish({ ok: true, provider: "o2switch_smtp", messageId });
      }
    };

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line) continue;
        // Multi-line SMTP responses have '-' at index 3 (e.g., 250-SIZE ...); wait for final line with space
        if (/^\d{3}-/.test(line)) continue;
        const m = line.match(/^(\d{3})\s(.*)$/);
        if (m) {
          handleReply(Number(m[1]), line);
        }
      }
    });
  });
}
