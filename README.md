Personal Portfolio website to demonstrate the current projects, my resume, and some defining moments of my life so far.

Built using next.js, typescript, tailwindcss, and react components

Pretty basic and mostly to get my name out there. My contact details are on here but obfuscated to avoid web scrapers slamming me.

## Local development and checks

Use Node.js 24 LTS and install the exact dependency versions in `package-lock.json`:

```sh
npm ci
npm run dev
```

Run the unit tests and production build before shipping changes:

```sh
npm test -- --runInBand
npm run build
```

The build includes ESLint and TypeScript checks. If installed dependencies have
missing files or differ from the lockfile, run `npm ci` again to replace
`node_modules` with a clean, reproducible installation.

For MCP integration checks, start a dedicated local server and run
`npm run test:mcp` in another terminal. See [the MCP guide](docs/mcp.md) for details;
this test deliberately exercises the server's rate limit.

## Shared content and publishing

Both the classic portfolio and `/desktop-preview` use shared content files.
See [the content guide](content/README.md) for editing project/profile data,
writing Markdown articles, publishing drafts, and running checks.
The blog is available at `/blog` and through the desktop Blog icon and Files menu.
