<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Two portfolio interfaces

This repository has two public portfolio interfaces with different layouts:

- The **classic site** uses the regular routes such as `/projects`, `/about`, and `/blog`.
- The **desktop preview** lives at `/desktop-preview` and presents the same portfolio as an interactive desktop with app windows.

Keep their content in sync while allowing their layouts and styling to differ. Shared portfolio content belongs in `src/content/` and shared types, date helpers, and content utilities belong in `src/lib/portfolio/`. Both interfaces should read from those shared modules instead of copying project, profile, journey, or blog content into page components.

The classic and desktop-preview interfaces may use separate display components and interaction patterns. For example, project cards and a full-page modal can remain on the classic site while the desktop preview uses a folder sidebar, file rows, and a project window. When changing shared content or its schema, inspect both interfaces and update both consumers as needed. Keep interface-specific presentation in that interface's route or component files, including `src/app/desktop-preview/desktop.css` for desktop-preview styling.

Mobile app preview metadata and screenshot-tour details extend the shared project records in `src/content/mobileApps.ts`; keep project descriptions and links sourced from the shared project data there.
