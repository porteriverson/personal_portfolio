# Desktop preview

This route is intentionally independent of the live homepage. The shared
`hiddenChromeRoutes` setting only hides the normal navbar/footer on this route.

- `Desktop.tsx`: icon launcher, window management, portfolio content.
- `Phone.tsx`: one phone launcher containing real-screen tours and product overviews.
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

## Next step: actual isolated demos

The desired next iteration is a separate demo build of each actual app, rather
than another portfolio implementation of its UI. Those builds need a fixture-only
runtime: no account clients, production network calls, analytics, permissions,
purchases, or device deletion APIs. Use fictional data and in-memory storage.

Keep their renderer separate from the phone launcher so an isolated build can
replace each tour/overview without changing desktop window management. The
current revision does not embed production apps or claim the screenshots are
running interactive app builds.
