# Theme system — Phase 2F Batch 7

PlaceSync has **one** theme implementation, not separate component trees. `frontend/public/theme-init.js` runs synchronously in the document head before Vite's React module and sets `html[data-theme]` using the saved `placesync.theme` value or `prefers-color-scheme`. `frontend/src/context/ThemeContext.jsx` reads the same preference, tracks `matchMedia` changes and publishes `{theme, setTheme, resolvedTheme}` through React Context. `ThemeSwitcher.jsx` renders three native buttons with accessible names and `aria-pressed`; selecting System follows subsequent operating-system changes. Only the theme preference persists: role demo state, drafts, simulations and notification choices stay in memory. Storage failures fall back to System without a page error; manual selection in that case lasts only until reload.

`frontend/src/styles/theme.css` defines the Midnight Indigo action family (#4F46E5, #4338CA hover, #3730A3 pressed), neutral canvas/surface/input layers, type, spacing, a visible focus ring, and semantic `*-text`/`*-soft` status pairs. `[data-theme="dark"]` overrides the affected semantic values; Tailwind's `@theme inline` points its utilities at the same custom properties. A CSS custom property such as `var(--secondary)` is resolved by the browser for the currently selected theme. `frontend/src/index.css`, `styles/public.css` and `styles/student.css` use these variables for shared layout and component states. Chart fills and Recharts axis/tooltip colours use token values; they are not a second palette. Light and dark do **not** invert each other.

## Browser evidence and measured contrast

Installed Edge and axe-core examined 13 representative routes in each theme. Initial axe findings: all 13 light routes had `color-contrast` violations because `--secondary: #64748b` measured **4.34:1** on `--surface-alt` and **4.25:1** on `--brand-soft` (both below 4.5:1). The revised light `--secondary: #526078` measures **5.80:1** on alternate surfaces and **6.36:1** on white, while the dark value remains unchanged. The synthetic pie chart's secondary segment initially measured **1.49:1** on light white and **1.75:1** on dark #101319; revised chart-secondary tokens measure **3.47:1** and **4.00:1** respectively. This preserves the primary Indigo series and the exact numerical/worded skill comparison.

Actual computed foreground/background samples are stored in `docs/screenshots/phase-2f/batch-7/after/contrast.json`. Selected measurements:

| Rendered combination | Light | Dark | Relevant threshold |
|---|---:|---:|---:|
| Primary text on panel | 17.85:1 | 17.06:1 | 4.5:1 |
| Secondary on panel | 6.36:1 | 8.87:1 | 4.5:1 |
| Table header on alternate surface | 5.80:1 | 7.80:1 | 4.5:1 |
| Input placeholder on input surface | 6.36:1 | 8.87:1 | 4.5:1 |
| White on Indigo primary button | 6.29:1 | 6.29:1 | 4.5:1 |
| Success / warning / error / info badge text on its soft surface | 5.21 / 6.84 / 5.91 / 6.16:1 | 8.76 / 9.42 / 7.69 / 7.45:1 | 4.5:1 |
| Input border against input surface | 3.51:1 | 5.63:1 | 3:1 |
| Keyboard focus ring against input surface | 6.29:1 | 9.33:1 | 3:1 |
| Primary chart on panel | 6.29:1 | 6.23:1 | 3:1 |
| Secondary chart on panel | 3.47:1 | 4.00:1 | 3:1 |

Measured colour pairs are **samples of actual rendered elements**, not certification of all combinations, hover layers or native OS appearances. Disabled controls are exempt from the ordinary text contrast criterion, though nearby explanations still use readable semantic text. Decorative dividers are not meaningful non-text indicators. `docs/screenshots/phase-2f/batch-7/{before,after}/` contains matched light/dark captures of public/auth, all three dashboards, data screens, chart and preview. New after-only images show keyboard focus, validation, menus, dialogs, toasts, empty/error states, statuses and mobile navigation.

## Learn by changing one token

1. Change `--secondary` locally, inspect the inactive theme switcher and table headers on both light and soft surfaces, then restore it. Why is testing only against white insufficient?
2. Choose System, switch the OS colour preference, then reload and change to a manual override. Which value is stored, and which one is resolved at render time?
3. Compare the pie chart's secondary arc and its `6 of 8` text summary. What does the graphic contribute, and why must the text remain?

Interview questions: Why run `theme-init.js` before the React bundle? What breaks when a component hardcodes a light colour while the root is dark? Why is a CSS variable useful in a Recharts `fill` but not proof of sufficient contrast? How do localStorage failures affect persistence but not the current React session?

Batch 8's final gallery adds representative light/dark and phone screenshots while retaining the Batch 7 computed-colour evidence. Production does not bundle the DEV-only role theme switchers or synthetic data; public/auth pages still support light/dark/system.
