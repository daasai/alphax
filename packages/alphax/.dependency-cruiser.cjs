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
        path: "(lib/db|@alpha/alphabase/tushare|@alpha/alphabase/market/tushareClient|@alpha/alphabase/market/tushareAdapter|@prisma/client)",
      },
    },
    {
      name: "alphax-no-alphabase-provider-runtime",
      severity: "error",
      comment:
        "AlphaX 运行时代码不得直接导入 AlphaBase Provider/Tushare 实现；必须通过 lib/alphabase/client 的私有 HTTP 契约调用独立服务。",
      from: { path: "^(app|lib)/" },
      to: { path: "(@alpha/alphabase/(market($|/)|tushare($|/)|src/market)|\.\./alphabase/src/(market|tushare)(/|$))" },
    },
    {
      name: "genui-renderer-is-pure",
      severity: "error",
      comment: "Generative UI Renderer 只能消费注册契约，不得直接访问 Prisma、AlphaBase Provider、模型 SDK 或 Agent 控制面。",
      from: { path: "^components/genui/" },
      to: { path: "(lib/(db|prismaV3|runtime|workbenches)|@prisma/client|@alpha/alphabase/(market|src/market)|openai|anthropic)" },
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
