## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Establish `reference-magnifi` as the sole runnable product application and preserve Magnifi’s eight work surfaces, global ask bar, sidebar rhythm, and Kevin 2.0 visual language. Remove the legacy `alpha-app` so there is one product shell and one regression target. Seed deterministic fixture mode, baseline browser screenshots for all eight routes, and CI that blocks structural drift from the approved shell.

## Acceptance criteria

- [ ] The repository contains one runnable Next.js application rooted in the Magnifi reference shell; `alpha-app` is removed and not kept as a parallel app or hidden route.
- [ ] All eight primary routes are reachable with preserved IA order: Conversations, Dashboard, Notifications, Investments, Research, Search, Trade, and History.
- [ ] Global ask bar, sidebar icon rail, card geometry, typography, and composer placement match the approved reference baseline at a fixed desktop viewport.
- [ ] Default landing route is Dashboard; Trade remains addressable but is not an executable order flow in this ticket.
- [ ] Fixture mode is the default data path for local dev, CI, and browser regression; README states Tushare is local-only and non-commercial per ADR 0001.
- [ ] Playwright (or equivalent) captures approved baseline screenshots for all eight routes using deterministic fixture data.
- [ ] CI runs lint, build, and the shell baseline browser checks on every push.

## Blocked by

None — can start immediately.
