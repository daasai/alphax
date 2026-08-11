import { LoginContent } from "./LoginContent";

export default function LoginPage() {
  // Read env vars server-side — never exposed to client bundle
  const testMode =
    process.env.AUTH_TEST_MODE === "true" || !process.env.WECHAT_APP_ID;
  const wechatConfigured = !!(
    process.env.WECHAT_APP_ID && process.env.WECHAT_APP_SECRET
  );

  return <LoginContent testMode={testMode} wechatConfigured={wechatConfigured} />;
}
