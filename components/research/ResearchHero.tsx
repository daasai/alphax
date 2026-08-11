import Link from "next/link";

/** Hero —— 对齐转录 06-research §3：标签 + 双行标题 + CTA + 底部提供方说明小字 */
export function ResearchHero() {
  return (
    <section className="rounded-2xl border border-outline-variant bg-tertiary-container px-6 py-6 text-on-tertiary-container">
      <div className="text-[11px] font-bold uppercase tracking-wide opacity-90">
        AlphaX Premium · 研究
      </div>

      <h1 className="font-display mt-2 text-2xl font-bold leading-snug">
        把你已经持有的标的研究透。
      </h1>
      <p className="mt-1 text-sm font-medium opacity-90">
        再顺带发现那些你自己翻不到的线索。
      </p>

      <Link
        href="/upgrade?source=research_hero"
        className="mt-4 inline-block rounded-lg bg-on-tertiary-container px-4 py-2.5 text-sm font-bold text-tertiary"
      >
        获取 Premium 研究
      </Link>

      <p className="mt-4 max-w-2xl text-[11px] leading-relaxed opacity-90">
        Wind 资讯与中信证券研究在免费档即可读全文；国泰君安研究与招商证券研究为 Premium
        解锁；机构深度纪要包即将上线，需在 Premium 之上另行订阅。研究正文版权归原机构所有，本产品仅作转载与来源标注。
      </p>
      <p className="mt-2 text-[11px] opacity-75">
        <a
          href="http://www.cninfo.com.cn"
          className="hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          巨潮资讯
        </a>
        <span aria-hidden className="mx-2">
          ·
        </span>
        <a
          href="http://www.csrc.gov.cn"
          className="hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          中国证监会
        </a>
      </p>
    </section>
  );
}
