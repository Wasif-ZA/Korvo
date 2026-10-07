<p align="center">
  <a href="#run-the-demo"><strong>Demo</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="#run-it-for-real"><strong>Run it for real</strong></a> &middot;
  <a href="#docs"><strong>Docs</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000" alt="Next.js 16">
  <img src="https://img.shields.io/badge/agents-Claude%20Haiku%204.5-D97757" alt="Claude Haiku 4.5">
  <img src="https://img.shields.io/badge/demo-zero%20keys-1a7f64" alt="Demo needs no keys">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT">
</p>

<br>

<p align="center">
  <img src="docs/screenshots/02-search-results.png" width="800" alt="Three scored contacts with guessed emails and research hooks">
</p>

<br>

# JobReach turns a company name into three people to email, and the emails.

Cold outreach for job seekers, run by four Claude agents.

**If your job search is the _cold call_, JobReach is the _warm intro_ you write yourself.**

You type a company and a role. JobReach finds three real contacts, guesses their emails, reads
what they have posted, scores who is likely to reply, and drafts a short personal email to each.
You review every draft. Nothing sends without your click.

**Stop writing the same cold email forty times.**

|        | Step         | Example                                               |
| ------ | ------------ | ----------------------------------------------------- |
| **01** | Run the demo | _`npm install && npm run demo`_                       |
| **02** | Search       | _`Find me contacts at Linear for Product Engineer`_   |
| **03** | Review, send | _Edit a draft, copy it, or send from your own Gmail._ |

> [!TIP]
> **✉️ Or hand it to your agent.** Paste this into Claude Code or Codex:
>
> ```text
> Clone https://github.com/Wasif-ZA/Korvo, run `npm install` then `npm run demo`,
> and open the URL Next.js prints. Search "Canva engineering manager" and show me the drafts.
> ```

<br>

## JobReach is right for you if

- ✅ You apply to **companies, not job boards**, and want a person to write to
- ✅ You **guess emails by hand** from first.last patterns
- ✅ You want each email to **mention something real** the person did
- ✅ You want to **send from your own inbox**, not a bulk tool
- ✅ You want to **track replies** from contacted to interviewing

<br>

## See it work

Demo mode, no keys.

<table>
<tr>
<td width="50%" valign="top"><img src="docs/screenshots/01-home.png" alt="Chat home with example prompts"><br><sub><b>Type a company and a role</b></sub></td>
<td width="50%" valign="top"><img src="docs/screenshots/02-search-results.png" alt="Three scored contacts"><br><sub><b>Three contacts, scored, with hooks</b></sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/screenshots/05-landing.png" alt="Landing page"><br><sub><b>The landing page</b></sub></td>
<td width="50%" valign="top"><img src="docs/screenshots/06-pricing.png" alt="Pricing page"><br><sub><b>Pricing</b></sub></td>
</tr>
</table>

<br>

## Problems JobReach solves

| Without JobReach                                                | With JobReach                                                                 |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ❌ You find a company's careers page and no person to write to. | ✅ Three contacts from the public web, GitHub and blogs.                      |
| ❌ You try five email guesses and three bounce.                 | ✅ A guessed email with a confidence score.                                   |
| ❌ Every email reads like a template.                           | ✅ Each draft uses a hook from what that person posted.                       |
| ❌ A bulk tool sends from its domain and lands in spam.         | ✅ You send from your own Gmail, with a warm-up ramp of 5, 10, then 20 a day. |
| ❌ Replies get lost in a spreadsheet.                           | ✅ A board: identified, contacted, responded, interviewing.                   |

<br>

## Why JobReach is different

|                             |                                                                |
| --------------------------- | -------------------------------------------------------------- |
| **No LinkedIn scraping.**   | LinkedIn's terms forbid it. Public web, GitHub and blogs only. |
| **Never sends on its own.** | Every draft needs your click.                                  |
| **Your inbox, your name.**  | Gmail OAuth, so replies thread in your own mail.               |
| **A demo with zero keys.**  | Every API route short-circuits to seed data in `lib/demo/`.    |

<br>

## How it works

```
company + role
      │
      ▼
 Contact Finder ──┬── Email Guesser ──┐
                  └── Research Agent ─┤   (in parallel)
                                      ▼
                                   Scoring
                                      ▼
                                Email Drafter
                                      ▼
                           Supabase (Postgres, RLS)
```

<details>
<summary>Open: agents, queue and stack</summary>

- All four agents call `claude-haiku-4-5-20251001` (set in `shared/models.ts`), with cached
  system prompts. Three use Claude's server-side web search.
- One BullMQ job per search (`worker/orchestrator/pipeline.ts`). Progress streams over Supabase
  Realtime. Jobs retry 3 times with backoff.

| Layer       | Choice                                                      |
| ----------- | ----------------------------------------------------------- |
| Web         | Next.js 16 (App Router, `proxy.ts`), React 19.2, Tailwind 4 |
| AI          | `@anthropic-ai/sdk` direct                                  |
| Queue       | BullMQ 5 on Redis (Railway)                                 |
| DB and auth | Supabase Postgres with RLS, Prisma 7                        |
| Payments    | Stripe Checkout and Customer Portal                         |
| Send        | Gmail API, the user's own OAuth                             |
| Watch       | PostHog and Sentry                                          |

Stack reasons, and what was not picked: [CLAUDE.md](./CLAUDE.md).

</details>

<br>

## Run the demo

```bash
git clone https://github.com/Wasif-ZA/Korvo
cd Korvo
npm install
npm run demo
```

Open the URL Next.js prints. No Supabase, Redis, Claude key, Stripe or Gmail needed. Seeded
searches: Linear, Canva, Atlassian; any other company falls back to Linear.

Login, Stripe checkout and real Gmail send are no-ops in demo mode.

## Run it for real

Follow [docs/SETUP.md](docs/SETUP.md): Supabase project, Anthropic key, Redis, then
`cp .env.example .env.local`, `npm run db:push`, and `npm run dev` plus `npm run dev:worker`.

## Docs

1. [`docs/SETUP.md`](docs/SETUP.md): real mode, step by step.
2. [`CLAUDE.md`](CLAUDE.md): every stack decision.

Tests: `npm test` (Vitest), `npm run test:e2e` (Playwright).

## License

MIT.
