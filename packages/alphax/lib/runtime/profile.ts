import { z } from "zod";

export const curatedProfileSchema = z.object({
  profileId: z.string().min(1),
  version: z.string().min(1),
  runtimePackage: z.string().min(1),
  sourceCommit: z.string().min(7),
  integrity: z.string().min(16),
  plugins: z.array(z.object({ id: z.string(), version: z.string(), integrity: z.string().min(8) })),
  tools: z.array(z.string()),
  networkPolicy: z.literal("deny-all"),
  shell: z.literal(false),
  mcp: z.literal(false),
  dynamicPlugins: z.literal(false),
  status: z.enum(["active", "revoked"]),
});

export type CuratedProfile = z.infer<typeof curatedProfileSchema>;

export const alphaReadonlyProfile: CuratedProfile = {
  profileId: "alpha-readonly",
  version: "1",
  runtimePackage: "runtime-double",
  sourceCommit: "feature-004",
  integrity: "alpha-owned-runtime-double-v1",
  plugins: [],
  tools: ["compare_etf"],
  networkPolicy: "deny-all",
  shell: false,
  mcp: false,
  dynamicPlugins: false,
  status: "active",
};

export function assertProfileUsable(profile: CuratedProfile, expectedRef: string, allowedPluginIds: readonly string[] = []) {
  const parsed = curatedProfileSchema.parse(profile);
  if (`${parsed.profileId}@${parsed.version}` !== expectedRef) throw new Error("PROFILE_REF_MISMATCH");
  if (parsed.status !== "active") throw new Error("PROFILE_REVOKED");
  if (parsed.plugins.some((plugin) => !allowedPluginIds.includes(plugin.id))) throw new Error("PROFILE_PLUGIN_DENIED");
  return parsed;
}
