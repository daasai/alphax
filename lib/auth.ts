import NextAuth from "next-auth";
import type { NextAuthConfig, Profile } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./db";

// WeChat Open Platform OAuth (网站应用 - qrconnect)
const WeChatProvider = {
  id: "wechat",
  name: "微信",
  type: "oauth" as const,
  authorization: {
    url: "https://open.weixin.qq.com/connect/qrconnect",
    params: {
      appid: process.env.WECHAT_APP_ID,
      response_type: "code",
      scope: "snsapi_login",
      // #wechat_redirect appended by WeChat docs requirement
    },
  },
  token: {
    url: "https://api.weixin.qq.com/sns/oauth2/access_token",
    async request({
      params,
    }: {
      params: { code: string };
    }) {
      const url = new URL("https://api.weixin.qq.com/sns/oauth2/access_token");
      url.searchParams.set("appid", process.env.WECHAT_APP_ID!);
      url.searchParams.set("secret", process.env.WECHAT_APP_SECRET!);
      url.searchParams.set("code", params.code);
      url.searchParams.set("grant_type", "authorization_code");

      const res = await fetch(url.toString());
      const tokens = await res.json();
      return { tokens };
    },
  },
  userinfo: {
    url: "https://api.weixin.qq.com/sns/userinfo",
    async request({
      tokens,
    }: {
      tokens: { access_token: string; openid: string };
    }) {
      const url = new URL("https://api.weixin.qq.com/sns/userinfo");
      url.searchParams.set("access_token", tokens.access_token);
      url.searchParams.set("openid", tokens.openid);
      url.searchParams.set("lang", "zh_CN");

      const res = await fetch(url.toString());
      return res.json();
    },
  },
  profile(profile: Profile & { openid?: string; nickname?: string; headimgurl?: string }) {
    return {
      id: profile.openid ?? profile.sub ?? "",
      name: profile.nickname ?? profile.name ?? "微信用户",
      image: profile.headimgurl ?? profile.picture ?? null,
      email: null,
    };
  },
  clientId: process.env.WECHAT_APP_ID,
  clientSecret: process.env.WECHAT_APP_SECRET,
};

export const authConfig: NextAuthConfig = {
  trustHost: true,
  adapter: PrismaAdapter(prisma),
  providers: [WeChatProvider],
  session: {
    strategy: "database",
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },
  callbacks: {
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublic =
        nextUrl.pathname.startsWith("/auth/") ||
        nextUrl.pathname.startsWith("/_next") ||
        nextUrl.pathname.startsWith("/favicon") ||
        nextUrl.pathname.startsWith("/api/auth");

      if (isPublic) return true;
      if (isLoggedIn) return true;

      // Beta access code fallback (keeps backward compat during transition)
      const betaCode = process.env.BETA_ACCESS_CODE;
      if (betaCode) {
        const cookieCode = nextUrl.searchParams.get("code");
        // Let middleware handle cookie-based beta access
        if (cookieCode === betaCode) return true;
      }

      return false;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
