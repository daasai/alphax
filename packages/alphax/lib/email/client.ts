import { Resend } from "resend";

let client: Resend | null = null;

export function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!client) client = new Resend(key);
  return client;
}

export const EMAIL_FROM = process.env.EMAIL_FROM ?? "AlphaX <onboarding@resend.dev>";

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    return { ok: false, skipped: true, error: "RESEND_API_KEY not configured" };
  }

  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
