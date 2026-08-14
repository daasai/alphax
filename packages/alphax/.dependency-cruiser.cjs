/** @type {import('dependency-cruiser').IConfiguration} */
/**
 * 分层护栏。既有循环依赖记在 .dependency-cruiser-known-violations.json，
 * 由 `npm run arch:lint`（--ignore-known）忽略；新增违规仍失败。
 */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment:
        "禁止循环依赖。请把共享类型抽到 lib/domain，或把互相调用的一方改成通过端口注入。",
      from: {},
      to: { circular: true },
    },
    {
      name: "domain-independent",
      severity: "error",
      comment:
        "lib/domain 不得依赖 infrastructure。不要从 domain 引用 lib/market、lib/db、app、@prisma/client 或 next；让适配器实现 domain 里的端口。",
      from: { path: "^lib/domain" },
      to: {
        path: "(^lib/(market|db|auth)\\b|^app/|^components/|@prisma/client|^next(/|$))",
      },
    },
    {
      name: "ui-no-infra",
      severity: "error",
      comment:
        "components/ 不得直接访问 Prisma 或 Tushare。请经 lib/hooks 或 /api/* 取数，行情走 getMarketData() 端口。",
      from: { path: "^components/" },
      to: {
        path: "(lib/db|@alpha/alphabase/market/tushareClient|@alpha/alphabase/market/tushareAdapter|@prisma/client)",
      },
    },
  ],
  options: {
    doNotFollow: {
      path: "(node_modules|\\.next|playwright-report|test-results)",
    },
    exclude: {
      path: "(\\.(spec|test)\\.(ts|tsx)$|^tests/|^e2e/|^scripts/|^fixtures/)",
    },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
      mainFields: ["module", "main", "types"],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
