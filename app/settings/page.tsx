"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";

export default function SettingsPage() {
  const { data: session } = useSession();
  const userName = session?.user?.name ?? "用户";
  const userEmail = session?.user?.email;

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-2xl font-bold">设置</h1>
          <p className="mt-1 text-sm text-on-surface-variant">账户信息与偏好（种子期）</p>

          <section className="mt-6 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <h2 className="text-sm font-semibold">账户</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-on-surface-variant">用户名</dt>
                <dd className="font-medium">{userName}</dd>
              </div>
              {userEmail ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-on-surface-variant">邮箱</dt>
                  <dd className="font-medium">{userEmail}</dd>
                </div>
              ) : null}
            </dl>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/auth/login" })}
              className="mt-4 rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold hover:bg-surface-container-low"
            >
              退出登录
            </button>
          </section>

          <section className="mt-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <h2 className="text-sm font-semibold">通知</h2>
            <p className="mt-1 text-xs text-on-surface-variant">
              推送与邮件偏好在通知页设置。邮件投递需完成发送配置后才会生效。
            </p>
            <Link
              href="/notifications"
              className="mt-3 inline-flex rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
            >
              打开通知设置
            </Link>
          </section>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar />
        </div>
      </div>
    </div>
  );
}
