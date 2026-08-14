import { sendEmail } from "./client";

interface WelcomeUser {
  email: string;
  name?: string | null;
}

export async function sendWelcome(user: WelcomeUser) {
  const name = user.name?.trim() || "研究者";
  return sendEmail({
    to: user.email,
    subject: "欢迎加入 AlphaX",
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1a1a1a;">
        <h1 style="font-size: 20px;">欢迎，${name}</h1>
        <p>你已登录 AlphaX —— A 股投资判断工作台。</p>
        <p>在这里你可以：</p>
        <ul>
          <li>用自然语言筛选与研究 A 股标的</li>
          <li>录入研究组合并跟踪判断前提</li>
          <li>查看官方披露与可核查的数据来源</li>
        </ul>
        <p style="font-size: 12px; color: #666;">本产品不提供买卖建议，所有结论均带来源标注与口径说明。</p>
      </div>
    `,
  });
}
