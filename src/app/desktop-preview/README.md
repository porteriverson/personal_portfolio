# Desktop preview

This route is intentionally independent of the live homepage. The shared
`hiddenChromeRoutes` setting only hides the normal navbar/footer on this route.

- `Desktop.tsx`: icon launcher, window management, portfolio content.
- `Phone.tsx`: one phone launcher containing a playable Whose Turn preview,
  real-screen tours, and product overviews.
- `ResumeWindow.tsx`: HTML résumé copy retained from `components/resumePage.tsx`.
- `desktop.css`: styles scoped to this preview.

## Assets

`public/desktop-preview/mountains.webp` is an original generated mountain wallpaper.
The desktop logo uses the existing `/favicon.ico` asset directly.

Third Counselor screenshots and icon come from `porteriverson/bishop-crm`:
`docs/app-store-assets/source/iphone-{01,02,03,05}.png` and
`apps/app/assets/icon.png`. The screenshot README confirms these are captures of
the actual React Native web renderer using fictional built-in sample contacts,
with the account client disabled. The screenshots are resized and encoded as WebP.

Elephrend screenshots come from the same existing portfolio image URLs used by
`projects/data/projectData.ts`. Its app icon comes from
`porteriverson/elephrend/assets/images/icon.png`. Whose Turn and Swipe Cleaner
product descriptions and feature lists are based on the source README files;
no fabricated screenshots are shown for those apps.

## Playable Whose Turn preview

`demos/whose-turn` reuses the app's TypeScript game engine, default settings,
and data types from `porteriverson/whose-turn` revision
`cb5e40a601b58deb0b63c7fa1ce590f2b3e40706`. The unused `maxPlayers` argument and
unused type import were removed from `gameLogic.ts`; its calculations are unchanged.

`WhoseTurn.tsx` renders browser versions of the actual home, lobby, game, settings,
and statistics screens. Colors match the app's Tailwind tokens. It provides:

- Sample players in a local lobby; add/remove, reorder, and choose who goes first.
- Original turn timers, auto-skip, rounds, pause counts, pause pools, and statistics.
- A perspective selector for exploring active and waiting player screens.
- Host pause/resume, end-game statistics, and play-again flows.

This is a browser recreation backed by the actual pure game engine, not an Expo
export or an iframe of the production app. In-memory state replaces Supabase
Presence/Broadcast and the session-code registry. The displayed code is marked
as a demo code. Native sound, haptics, keep-awake, sharing, and device identity are
omitted. No production client, SDK, credentials, permission requests, or network
calls are imported into this demo. Leaving the playable preview resets it.

The phone loads the playable renderer lazily. The original screenshot tours for
Third Counselor and Elephrend and the Swipe Cleaner product overview remain.

## Next steps for the other apps

The remaining apps can follow this source-backed browser approach or use a
separate demo build of the actual React Native web app. Both need a fixture-only
runtime: no account clients, production network calls, analytics, permissions,
purchases, or device deletion APIs. Use fictional data and in-memory storage.

Keep their renderer separate from the phone launcher so an isolated build can
replace each tour/overview without changing desktop window management. The
current revision does not embed production apps or claim the screenshot tours
are running interactive app builds.
