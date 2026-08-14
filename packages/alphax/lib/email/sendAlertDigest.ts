import type { Alert } from "@alpha/alphabase/alerts/types";
import { sendEmail } from "./client";

interface DigestUser {
  email: string;
  name?: string | null;
}

export async function sendAlertDigest(user: DigestUser, alerts: Alert[]) {
  const name = user.name?.trim() || "研究者";
  const items = alerts
    .map(
      (a) =>
        `<li><strong>${a.title}</strong><br/>${a.affectedObject} · ${a.detectedFact}<br/><span style="color:#666;font-size:12px;">${a.source}</span></li>`,
    )
    .join("");

  return sendEmail({
    to: user.email,
    subject: `AlphaX 提醒：${alerts.length} 条新触发`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1a1a1a;">
        <h1 style="font-size: 20px;">${name}，有 ${alerts.length} 条新提醒</h1>
        <ul>${items}</ul>
        <p style="font-size: 12px; color: #666;">请在应用内查看详情并核对来源。不构成投资建议。</p>
      </div>
    `,
  });
}
