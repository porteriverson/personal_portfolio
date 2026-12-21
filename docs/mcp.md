# Portfolio MCP

Recruiters and technical peers can connect a remote MCP client to
`https://porteriverson.com/api/mcp` after this change is deployed. Visitor
instructions are available from the “Connect your agent” icon on `/desktop-preview`
and at `/connect`, linked from the classic site footer. The desktop app opens in
its own window and copies the endpoint on the current origin. Locally use
`http://localhost:3000/api/mcp`.

## Public surface

The server uses the official MCP TypeScript SDK, stateless Streamable HTTP, and
JSON responses. It supports initialization, notifications, tool discovery, and
tool calls through POST. GET and DELETE return 405: there is no persistent SSE
stream or session. A compatible client does not need a portfolio login or key.
Client apps and organizations may restrict custom connectors independently.

Tools:

- `get_profile`: professional overview, education, self-reported skills.
- `search_projects`: keyword, technology, and project-type filters; up to 10 results.
- `get_project`: project ID or exact title, contributions, stack, public links.
- `get_experience`: published work history, optionally filtered by keywords.
- `search_portfolio`: lexical search across profile, experience, projects, and published articles.
- `search_posts`: browse or search published article metadata.
- `get_post`: read a published article by slug, including its Markdown and source URL.

All tools retrieve curated content from shared TypeScript records and a fixed local
Markdown directory. No tool accepts a file path, fetches arbitrary URLs, or calls
a database, shell, private account, or model. The visitor's agent generates the
answer; the site incurs hosting costs rather than model inference costs.

## Content maintenance

- Projects come from `src/content/projects.ts`, shared with both site versions and
  phone overviews. `src/lib/portfolio/catalog.ts` explicitly selects public fields
  so new website fields do not automatically become MCP output. New catalog
  projects are discoverable, including non-featured projects.
- Profile and work history come from `src/content/profile.ts`, which also feeds
  both résumé views and the generated PDF. Website-only additional experience
  and the personal About timeline are not included in the MCP profile.
- Articles come from `content/blog/*.md`. Only explicit `draft: false` records
  enter search, article tools, linked project articles, or either site interface.
  Read `content/README.md` for publishing instructions. Draft files committed to a
  public repository are readable there even though the site and MCP exclude them.
- No direct email address, phone number, compensation, work-authorization status,
  or availability is included. Treat every published article as public.
- Every record includes a source URL. Present/current labels retain their
  published meaning, and are not independently checked at request time. No
  artificial last-verified date is supplied. Project links are published links,
  not fetched or verified live by the server.
- Search matches keywords, not semantic meaning or candidate suitability. Empty
  results must not be described as proof that Porter lacks a skill. Group
  projects preserve the stated personal contribution. Architecture rationale and lessons must come from the published descriptions or
  linked articles. Missing rationale or metrics must remain unknown.

## Tradeoffs and boundaries

The benefit is lower effort for a recruiter to find relevant evidence and for a
peer to inspect the documented technical work. Structured public access also
makes bulk collection, comparisons, profiling, and reuse easier. Once content is
returned, this server cannot enforce retention limits, prevent training or
copying, or ensure that a third-party agent summarizes it accurately. Publishing
the same content on a web page already permits collection, but this makes it more
convenient. Treat every response as intentionally public and downloadable.

Use factual evidence rather than a server-generated hiring score. Do not add
sensitive personal traits to the recruiter tool surface just because those
traits are mentioned elsewhere. New content, external data sources, and tools
with side effects need their own access and abuse controls.

## Request controls and deployment

- Host and browser Origin allowlists reject unknown hosts and origins. Requests
  without Origin are accepted for server-side clients. Default allowed origins:
  the production domain (with and without www) and localhost/127.0.0.1 on port 3000.
  Trusted Vercel deployment URLs from deployment environment variables are added.
- `MCP_ALLOWED_ORIGINS` optionally adds comma-separated exact origins (scheme,
  hostname, and port; no trailing slash). This also allows their hostnames. Add
  only origins you intend to support; CORS/Origin checks are not authentication
  and cannot prevent scraping by non-browser clients.
- `MCP_ENABLED=false` disables the endpoint with 503 without changing content.
- The SDK caps request bodies at 16 KiB, including chunked requests. Query strings
  inside tool arguments are capped at 300 characters and result counts at 10.
- A shared in-memory ceiling allows 120 POSTs per minute per running instance.
  It is a burst guard only: it resets on restarts, is not coordinated across
  replicas, and one caller can consume the instance allowance. Configure a
  provider/WAF rate limit for `/api/mcp` and hosting spend alerts before public
  launch. Use a distributed limiter if consistent cross-instance quotas matter.
- No application logs store tool arguments or visitor questions. Hosting access
  logs and the visitor's chosen provider may retain information independently.
  Responses use `Cache-Control: no-store`; this does not control downstream copies.
- Deploy behind HTTPS. This work does not deploy the site or configure external
  firewall/billing settings. Do not advertise the production URL as live until
  the deployed smoke test passes.

## Verification

Run `npm run build`. Start the site using `npm run dev` or a production build with
`npm start`, then run `npm run test:mcp`. The integration test connects with the
official SDK, discovers tools, queries all tools, checks contribution attribution,
and exercises malformed arguments, origin/host checks, body limits, and the burst
ceiling. Override `MCP_TEST_URL` for a preview deployment. The test sends more than
120 requests to verify the instance limit; run against a local dedicated instance,
not a production endpoint shared with visitors.

Security references:

- https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/SECURITY.md
- https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html
