# Phase 2A verification — 26 December 2026

## Implemented

- Original SVG mark and favicon; locally bundled Inter.
- Midnight Indigo semantic tokens, light/dark/system appearance and persistence.
- Responsive desktop/sidebar and mobile drawer with role-navigation previews.
- All requested UI primitive categories, grouped into small modules.
- Interactive showcase: buttons, forms, validation, search, pagination, tabs, menus, dialogs, tooltips, toasts and feedback states.
- Student concept with derived fixture metrics, drive cards, stage summary, skill coverage chart, interview and simulator explanation.
- Root health check preserved; two new routes are development-only.

## Actual checks

| Check | Result |
|---|---|
| `npm run lint` | Passed without warnings after fixes |
| `npm run build` | Passed |
| `npm run test:ui` | 17 tests passed (Microsoft Edge / Chromium) |
| Viewport matrix | Both pages at 375, 390, 768, 1024 and 1440px, in light and dark themes |
| Overflow | No page-level horizontal overflow in the matrix; desktop content clears sidebar |
| Themes | Light/dark persistence and live OS preference changes verified |
| Keyboard | Dialog cycling/Escape/focus restoration, menu arrows, tabs and tooltip dismissal verified |
| Components | Validation, password visibility, field controls, disabled/loading states, buttons, table search/pagination, retry and toast dismissal verified |
| Navigation | All three role previews, collapse/expand, mobile drawer and placeholder actions verified |
| Contrast | 10 semantic text/background combinations checked in both themes; all at least 4.5:1 |
| Reduced motion | Skeleton animation disabled under the preference |
| Live backend | Browser displayed Connected; retry passed against actual Spring endpoint |
| Production | Preview routes unavailable; preview identifiers/fixture names absent from generated JS |
| Runtime exceptions | None in the final automated page-error captures |

## Issues found and corrected

1. Fontsource v6 does not export the proposed latin.css path. Switched to its supported package CSS export; fonts are locally bundled and unicode-ranged.
2. Lint identified context exports mixed with components and a render-time ref write. Context definitions were separated, and the unnecessary ref removed.
3. Keyboard testing found that native dialog Tab traversal could leave document focus. Added explicit first/last focus cycling.
4. Screenshot timing caught the sidebar transition mid-frame. Captures now finish finite transitions and assert sidebar/content bounds.
5. Toast assertions initially matched the spinner's live status too. Added a meaningful accessible name to the toast region and narrowed test selectors.

## Screenshots

All 22 PNGs are in `docs/screenshots/phase-2a/`:

- `student-{375,390,768,1024,1440}-{light,dark}.png`
- `showcase-{375,390,768,1024,1440}-{light,dark}.png`
- `student-collapsed.png`
- `mobile-navigation.png`

These are real browser captures, not generated mockups.

## Limitations

- Automated testing used installed Edge; Firefox and Safari have not been tested.
- The in-app browser's Lighthouse command is unsupported, so no Lighthouse score is claimed.
- Contrast, keyboard and responsive checks do not constitute comprehensive WCAG certification or a screen-reader audit.
- No business authentication, real applications, eligibility engines, uploads or account actions exist.
- GitHub CI has not been run remotely. Existing lint/build CI remains configured; browser checks are currently local.
- No backend build was repeated in Phase 2A because backend files were not modified; the live health regression was executed.

## Reproduce

Start PostgreSQL and the backend as documented in README, then:

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run test:ui
```

Playwright starts/reuses Vite on 5173 and a production preview on 4173. It uses the installed Edge browser without downloading system software. Set PLAYWRIGHT_CHANNEL for a different installed compatible channel. Screenshots regenerate during the suite.
