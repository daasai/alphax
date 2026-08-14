import type { CompanyProfile, CompanyTabMeta } from "@alpha/alphabase/company/types";

export interface CompanyTabProps {
  profile: CompanyProfile;
  tabMeta: CompanyTabMeta;
}

/** 统一的 Ask 语境句式：解释一下 <公司>（<代码>）的 <小节> */
export function askFor(profile: CompanyProfile, topic: string): string {
  const { name, tsCode } = profile.identity;
  return `解释一下${name}（${tsCode}）的 ${topic}`;
}
