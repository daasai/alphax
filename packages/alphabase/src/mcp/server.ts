#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import {
  buildCompanyProfileFromMarket,
  evaluateConditions,
  getMarketData,
  replayCurrentWeights,
  yearsAgoYmd,
  yyyymmdd,
} from "../client";
import { getStockSeries } from "../services/stockSeries";

const server = new Server(
  { name: "alphabase", version: "0.1.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "market_quote",
      description: "Get market snapshot quotes for A-share securities by ts codes.",
      inputSchema: {
        type: "object",
        properties: {
          codes: { type: "array", items: { type: "string" }, description: "Ts codes e.g. 600519.SH" },
        },
        required: ["codes"],
      },
    },
    {
      name: "market_securities",
      description: "Search A-share securities by symbol or name.",
      inputSchema: {
        type: "object",
        properties: { q: { type: "string" } },
        required: ["q"],
      },
    },
    {
      name: "market_indices",
      description: "Get major A-share index cards (SSE, SZSE, ChiNext, CSI300).",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "market_status",
      description: "Heuristic market open/closed status for A-shares.",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "market_disclosures",
      description: "Get disclosure announcements for given ts codes.",
      inputSchema: {
        type: "object",
        properties: {
          codes: { type: "array", items: { type: "string" } },
          limit: { type: "number" },
        },
        required: ["codes"],
      },
    },
    {
      name: "company_profile",
      description: "Build company research profile from market data.",
      inputSchema: {
        type: "object",
        properties: { code: { type: "string" } },
        required: ["code"],
      },
    },
    {
      name: "stock_series",
      description: "Historical PE, price, ROE series and disclosures for a security.",
      inputSchema: {
        type: "object",
        properties: { code: { type: "string" } },
        required: ["code"],
      },
    },
    {
      name: "analytics_returns",
      description: "Replay portfolio weights and compute return analytics.",
      inputSchema: {
        type: "object",
        properties: {
          holdings: {
            type: "array",
            items: {
              type: "object",
              properties: {
                tsCode: { type: "string" },
                name: { type: "string" },
                weight: { type: "number" },
              },
              required: ["tsCode", "name", "weight"],
            },
          },
        },
        required: ["holdings"],
      },
    },
    {
      name: "alerts_evaluate",
      description: "Evaluate monitor conditions against a market snapshot (stateless).",
      inputSchema: {
        type: "object",
        properties: {
          conditions: { type: "array", items: { type: "object" } },
          snapshot: { type: "array", items: { type: "object" } },
          asOf: { type: "string" },
          knownAlertIds: { type: "array", items: { type: "string" } },
        },
        required: ["conditions", "snapshot", "asOf"],
      },
    },
  ],
}));

const quoteSchema = z.object({ codes: z.array(z.string()) });
const securitiesSchema = z.object({ q: z.string() });
const disclosuresSchema = z.object({
  codes: z.array(z.string()),
  limit: z.number().optional(),
});
const codeSchema = z.object({ code: z.string() });
const returnsSchema = z.object({
  holdings: z.array(
    z.object({ tsCode: z.string(), name: z.string(), weight: z.number() }),
  ),
});
const alertsSchema = z.object({
  conditions: z.array(z.record(z.unknown())),
  snapshot: z.array(z.record(z.unknown())),
  asOf: z.string(),
  knownAlertIds: z.array(z.string()).optional(),
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const market = getMarketData();
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "market_quote": {
        const { codes } = quoteSchema.parse(args);
        const rows = await market.getSnapshot({ tsCodes: codes });
        return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
      }
      case "market_securities": {
        const { q } = securitiesSchema.parse(args);
        const rows = await market.searchSecurities(q);
        return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
      }
      case "market_indices": {
        const indices = [
          { label: "上证指数", tsCode: "000001.SH" },
          { label: "深证成指", tsCode: "399001.SZ" },
          { label: "创业板指", tsCode: "399006.SZ" },
          { label: "沪深300", tsCode: "000300.SH" },
        ];
        const end = yyyymmdd();
        const start = yyyymmdd(new Date(Date.now() - 10 * 86400000));
        const cards = await Promise.all(
          indices.map(async (idx) => {
            const rows = await market.getIndexDaily(idx.tsCode, { start, end });
            const latest = rows.at(-1);
            return { ...idx, value: latest?.close ?? null, changePct: latest?.pctChg ?? null };
          }),
        );
        return { content: [{ type: "text", text: JSON.stringify(cards, null, 2) }] };
      }
      case "market_status": {
        const now = new Date();
        const hour = now.getHours();
        const day = now.getDay();
        const open = day >= 1 && day <= 5 && hour >= 9 && hour < 15;
        return { content: [{ type: "text", text: JSON.stringify({ open, asOf: now.toISOString() }) }] };
      }
      case "market_disclosures": {
        const { codes, limit = 20 } = disclosuresSchema.parse(args);
        const period = { start: yearsAgoYmd(1), end: yyyymmdd() };
        const all = (
          await Promise.all(
            codes.map((tsCode) =>
              market.getDisclosures({ tsCode, categories: ["announcement", "forecast"], period }),
            ),
          )
        ).flat();
        all.sort((a, b) => b.date.localeCompare(a.date));
        return { content: [{ type: "text", text: JSON.stringify(all.slice(0, limit), null, 2) }] };
      }
      case "company_profile": {
        const { code } = codeSchema.parse(args);
        const profile = await buildCompanyProfileFromMarket(code);
        return { content: [{ type: "text", text: JSON.stringify(profile, null, 2) }] };
      }
      case "stock_series": {
        const { code } = codeSchema.parse(args);
        const data = await getStockSeries(code);
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }
      case "analytics_returns": {
        const { holdings } = returnsSchema.parse(args);
        const result = await replayCurrentWeights({
          market,
          holdings,
          period: {
            start: yearsAgoYmd(1),
            end: yyyymmdd(),
          },
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }
      case "alerts_evaluate": {
        const { conditions, snapshot, asOf, knownAlertIds = [] } = alertsSchema.parse(args);
        const hits = evaluateConditions(
          conditions as unknown as Parameters<typeof evaluateConditions>[0],
          snapshot as unknown as Parameters<typeof evaluateConditions>[1],
          asOf,
          knownAlertIds,
        );
        return { content: [{ type: "text", text: JSON.stringify(hits, null, 2) }] };
      }
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text", text: JSON.stringify({ error: message }) }], isError: true };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
