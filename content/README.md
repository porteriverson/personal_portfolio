# Shared portfolio content

The classic site and desktop preview are two interfaces to the same content.

- `src/content/projects.ts`: project facts, descriptions, dates, technologies, contributions, screenshots, and links. Missing dates stay unknown.
- `src/content/profile.ts`: introduction, résumé, education, skills, and work history. Both résumé views and the downloadable PDF use this file. The MCP publishes the professional profile and work history; website-only additional experience stays outside its profile response.
- `src/content/journey.ts`: the personal timeline used by both About views.
- `src/content/mobileApps.ts`: phone preview presentation (screen tours, icons, feature lists). Names, descriptions, and project links come from the project catalog through `projectId`.
- `src/components/siteConfig.ts`: navigation and contact links.
- `content/blog/*.md`: articles used by the classic blog, desktop Blog window, and MCP. The shared Markdown renderer is `src/components/blog/BlogContent.tsx`.

## Write an article

1. Copy `content/blog/_template.md` to a lowercase, hyphenated filename such as `content/blog/why-i-built-elephrend.md`. The filename becomes `/blog/why-i-built-elephrend`.
2. Set the title, one-sentence description, and quoted `YYYY-MM-DD` publication date. Keep `draft: true` while writing.
3. Optionally add tags and numeric `projectIds` from `src/content/projects.ts` (for example, `projectIds: [7]`). These connect the story to its project in the article and MCP.
4. Write in Markdown. Headings, paragraphs, links, images, lists, quotes, and fenced code blocks are supported. Raw HTML is not rendered.
5. Set `draft: false`, run `npm test -- --runInBand` and `npm run build`, then commit and deploy. No manual article index or second copy is needed.

Only the literal YAML boolean `draft: false` publishes an article. A missing flag, `true`, or the string `"false"` stays unpublished. Drafts are excluded before content is passed to the desktop/browser and MCP; direct draft URLs return 404. Files committed to a public repository are still publicly readable there, so keep confidential notes outside this repository.

Published articles require a nonempty title, description, body, valid date, and known project references. Invalid published metadata fails the build rather than silently publishing a broken post. Dates sort posts; this is not a scheduled publishing system. Updating the deployed site requires a new deployment. There is no browser-based editor or database.

The existing `/Porter_Iverson_Resume_2025.pdf` URL redirects to `/resume/download`, which creates a PDF from the shared résumé data. Do not upload another manually maintained résumé PDF.

## Voice

Be clear, direct, and candid. Explain the problem, what you chose, why you chose it, and how it went. Use concrete examples and distinguish your own contribution from the team's. Write about uncertainty, mistakes, and changed decisions when they matter. Avoid promotional filler, inflated claims, and invented metrics. These same stories should give cover letters evidence and a natural voice.

## Checks

- `npm test -- --runInBand`: publication validation, draft exclusion, shared project/phone consistency, assets, and missing dates.
- `npm run build`: lint, type checking, and production generation.
- `npm run dev`, then `npm run test:mcp`: MCP discovery, article tools, source attribution, and request controls against a dedicated local server. This test deliberately consumes the rate limit; do not run it against shared production traffic.
