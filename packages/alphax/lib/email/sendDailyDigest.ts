import { sendEmail } from "./client";

interface DigestUser {
  email: string;
  name?: string | null;
}

interface DailySummary {
  headline: string;
  bullets: string[];
  asOf: string;
}

export async function sendDailyDigest(user: DigestUser, summary: DailySummary) {
  const name = user.name?.trim() || "研究者";
  const bullets = summary.bullets.map((b) => `<li>${b}</li>`).join("");

  return sendEmail({
    to: user.email,
    subject: `AlphaX 日报 · ${summary.asOf}`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1a1a1a;">
        <h1 style="font-size: 20px;">${name} 的研究日报</h1>
        <p>${summary.headline}</p>
        <ul>${bullets}</ul>
        <p style="font-size: 12px; color: #666;">数据截至 ${summary.asOf}。不构成投资建议。</p>
      </div>
    `,
  });
}
