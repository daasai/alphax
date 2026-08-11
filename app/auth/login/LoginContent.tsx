"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

const TEST_USERS = [
  { name: "种子用户 A", emoji: "🌱" },
  { name: "种子用户 B", emoji: "🔬" },
  { name: "测试研究员", emoji: "📊" },
];

interface Props {
  testMode: boolean;
  wechatConfigured: boolean;
}

function LoginForm({ testMode, wechatConfigured }: Props) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const [customName, setCustomName] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loginAsTestUser(name: string) {
    setLoading(name);
    setError(null);
    try {
      const res = await fetch("/api/auth/test-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? "登录失败");
      }
      // Hard redirect so the new session cookie is sent on the next request
      window.location.href = callbackUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败，请重试");
      setLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo & title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 mb-4">
            <span className="text-white text-2xl font-bold">α</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">AlphaX</h1>
          <p className="text-sm text-gray-400">A 股投资判断工作台</p>
        </div>

        {/* Test mode banner */}
        {testMode && (
          <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-2.5">
            <span className="text-amber-400 text-xs font-semibold uppercase tracking-wide">测试模式</span>
            <span className="text-amber-300/70 text-xs">微信登录未配置，使用虚拟用户</span>
          </div>
        )}

        {/* WeChat login */}
        {wechatConfigured && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
            <p className="text-center text-gray-300 text-sm">使用微信扫码登录，开始你的研究</p>
            <button
              onClick={() => signIn("wechat", { callbackUrl })}
              className="w-full flex items-center justify-center gap-3 bg-green-500 hover:bg-green-400 text-white rounded-xl py-3 px-4 text-sm font-medium transition-colors"
            >
              <WeChatIcon />
              微信扫码登录
            </button>
          </div>
        )}

        {/* Test user login */}
        {testMode && (
          <div className="bg-gray-900 border border-amber-500/20 rounded-2xl p-6 space-y-4">
            <p className="text-center text-gray-400 text-xs">选择虚拟用户快速体验</p>

            <div className="space-y-2">
              {TEST_USERS.map((u) => (
                <button
                  key={u.name}
                  onClick={() => loginAsTestUser(u.name)}
                  disabled={loading !== null}
                  className="w-full flex items-center gap-3 rounded-xl border border-gray-700 px-4 py-3 text-sm text-gray-200 hover:border-amber-500/50 hover:bg-amber-500/5 transition-colors disabled:opacity-50"
                >
                  <span className="text-base">{u.emoji}</span>
                  <span className="font-medium">{u.name}</span>
                  {loading === u.name && (
                    <span className="ml-auto text-xs text-amber-400">登录中…</span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-gray-600">
              <span className="flex-1 border-t border-gray-800" />
              或自定义昵称
              <span className="flex-1 border-t border-gray-800" />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && customName.trim()) {
                    void loginAsTestUser(customName.trim());
                  }
                }}
                placeholder="输入任意昵称"
                maxLength={20}
                className="flex-1 rounded-xl border border-gray-700 bg-gray-800 px-3 py-2.5 text-sm text-gray-200 placeholder-gray-500 outline-none focus:border-amber-500/50"
              />
              <button
                onClick={() => customName.trim() && loginAsTestUser(customName.trim())}
                disabled={!customName.trim() || loading !== null}
                className="rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 px-4 py-2.5 text-sm font-semibold text-gray-950 transition-colors"
              >
                进入
              </button>
            </div>

            {error && (
              <p className="text-center text-xs text-red-400">{error}</p>
            )}
          </div>
        )}

        {!testMode && !wechatConfigured && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 text-center space-y-2">
            <p className="text-gray-400 text-sm">系统未配置登录方式</p>
            <p className="text-gray-600 text-xs">请联系管理员或在 .env.local 中设置 WECHAT_APP_ID</p>
          </div>
        )}

        <p className="text-center text-xs text-gray-700">
          当前为种子用户内测阶段 · 仅受邀用户可访问
        </p>
      </div>
    </div>
  );
}

function WeChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8.667 10.333c.644 0 1.167-.523 1.167-1.167S9.311 8 8.667 8 7.5 8.523 7.5 9.167s.523 1.166 1.167 1.166zm5.333 0c.644 0 1.167-.523 1.167-1.167S14.644 8 14 8s-1.167.523-1.167 1.167.523 1.166 1.167 1.166zM12 2C6.477 2 2 6.477 2 12c0 1.821.487 3.53 1.338 5L2.5 21l4.244-.962A9.953 9.953 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.634 0-3.16-.47-4.45-1.28l-.317-.19-3.247.736.748-3.163-.207-.33A7.966 7.966 0 014 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z" />
    </svg>
  );
}

export function LoginContent(props: Props) {
  return (
    <Suspense>
      <LoginForm {...props} />
    </Suspense>
  );
}
