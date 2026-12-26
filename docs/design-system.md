# PlaceSync design system — Phase 2A

## Review

Run `npm --prefix frontend run dev` from the repository root.

| URL | Purpose |
|---|---|
| `/status` | Existing live health check (relocated from `/` in Phase 2B) |
| `/design-system` | Component reference with working local interactions |
| `/preview/student` | Fictional student overview for design approval |
| `/student/dashboard` | Development-only interactive [student portal](student-portal.md) |

The design showcase, student concept and student portal are absent from production builds. Their roles, dates and records are examples, not authentication or operational recruitment data.

## Visual language

Modern Bento for summaries; structured tables for records. Midnight Indigo primary (#4F46E5), Inter Variable, 4px spacing base, 20–24px panel padding, 14px panels, 8px controls, 248/76px sidebar and a drawer below 1024px. At 640px, compact panels may share a row; at 1024px, the 12-column grid supports 4/6/8-column spans. Mobile reading order follows DOM order.

Brand: the original SVG in `frontend/public/favicon.svg` combines two open-book pages with an upward connecting path. `Brand.jsx` uses this same asset in full and compact modes. Inter is locally bundled by `@fontsource-variable/inter` under its OFL license (included in the installed package). No external font request is required at runtime.

## File responsibilities

```text
frontend/
├── public/
│   ├── favicon.svg                  Brand source and favicon
│   └── theme-init.js                Pre-paint appearance
├── playwright.config.js             Browser test configuration
├── tests/design.spec.js             17 interaction/responsive checks
└── src/
    ├── styles/theme.css             Palette and semantic theme tokens
    ├── index.css                    Tailwind, fonts, primitives and layout CSS
    ├── context/
    │   ├── contexts.js              Context definitions
    │   ├── ThemeContext.jsx         ThemeProvider
    │   └── ToastContext.jsx         ToastProvider and live announcements
    ├── hooks/
    │   ├── useTheme.js
    │   └── useToast.js
    ├── config/navigation.js         Three role-preview menus
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.jsx          Header, sidebar, drawer and placeholders
    │   │   └── SidebarNavItem.jsx    Active links and collapsed tooltips
    │   ├── shared/
    │   │   ├── Brand.jsx
    │   │   ├── ThemeSwitcher.jsx
    │   │   └── Recruitment.jsx      Drive, eligibility, application, stage,
    │   │                            skill, interview and offer patterns
    │   └── ui/
    │       ├── Button.jsx           Button variants and IconButton
    │       ├── Forms.jsx            Field, input, password, search, select,
    │       │                        textarea, checkbox, radio and switch
    │       ├── Display.jsx          Card, BentoGrid, MetricCard, badge, avatar,
    │       │                        breadcrumb, progress and feedback states
    │       ├── DataTable.jsx        Semantic table and pagination
    │       ├── Dialog.jsx           Accessible modal/drawer primitive
    │       ├── DropdownMenu.jsx     Context actions and keyboard traversal
    │       ├── Tabs.jsx
    │       ├── Tooltip.jsx
    │       └── Status.jsx           Original live health indicator
    ├── features/
    │   ├── health/useHealth.js       Existing API logic, unchanged
    │   └── preview/
    │       ├── PreviewRoutes.jsx    Development-only boundary
    │       ├── demoData.js          Shared fictional fixtures
    │       ├── FormExamples.jsx     Local controlled validation example
    │       └── TableExample.jsx     Search, pagination and empty results
    └── pages/
        ├── DevelopmentStatusPage.jsx
        ├── DesignShowcasePage.jsx
        └── StudentPreviewPage.jsx
```

Backend files, API client, Maven Wrapper, Flyway and Compose were preserved.

## How theme management works

`theme-init.js` reads `placesync.theme` before React renders. It applies light/dark to the document, resolving system preference when necessary. ThemeProvider independently initializes from the same preference, subscribes to OS changes, updates the document and persists the selection. Storage failure falls back gracefully. Components use semantic CSS variables, so one implementation supports both themes.

The primary button keeps white text on indigo in both themes. Links and selected navigation use `--brand-text`, which becomes lighter in dark mode. Raw green/yellow/red colours are not automatically safe text colours: the paired semantic `*-text` and `*-soft` variables provide readable combinations.

## Customization

Dark appearance uses pure black (`#000`) for the page, panels and inputs. Neutral grey borders and raised controls separate surfaces; indigo remains the action and focus accent.

### Colours

Edit `src/styles/theme.css`. Update `--brand`, `--brand-hover`, `--brand-pressed`, `--brand-text`, `--brand-soft`, `--accent`, `--focus` and chart colours as a coordinated palette. Then check both themes and run the contrast test. Keep the favicon's palette synchronized separately.

### Typography, spacing and shape

Adjust `--text-page`, `--text-section`, `--text-card`, `--space-card`, `--space-grid`, `--radius-card` and `--radius-control`. The font family is defined in `@theme inline`; its files are imported in index.css. Tailwind spacing uses the 4px base.

### Components and props

Props describe what the caller needs; local state describes what the component is currently doing.

```jsx
<Button variant="outline" onClick={() => setOpen(true)}>
  Review example
</Button>
<Dialog open={open} onClose={() => setOpen(false)} title="Review">
  <p>Example content</p>
</Dialog>
```

`open` is owned by the page. Dialog receives it as a prop and calls `onClose` to request a change. No global state is needed for an isolated dialog.

`FormField` supplies a unique ID and accessibility attributes to the control through its child function:

```jsx
<FormField label="Email" error={error}>
  {props => <Input {...props} value={email}
    onChange={event => setEmail(event.target.value)} />}
</FormField>
```

The form validates locally; it never sends or saves credentials. The native disabled academic example communicates the future verification boundary.

### Add a reusable component

1. Identify behaviour shared by more than one page.
2. Add a small component to `components/ui` (generic) or `components/shared` (recruitment presentation).
3. Use semantic tokens, native controls and explicit accessible names.
4. Demonstrate its normal, empty, disabled and error states where relevant.
5. Add an interaction test for behaviour with meaningful failure cases.

Do not create a generic configuration framework for one component.

### Add navigation

Import a Lucide icon into `config/navigation.js` and add `[label, Icon, path]` to the appropriate preview list. Omit the path for an unimplemented workflow; AppShell displays an honest placeholder. For real routes, register the page in the appropriate route module. A navigation entry is never an authorization check.

### Fixtures and charts

`demoData.js` is the single reference for fictional companies, drives, applications, interview and skills. Counts in the student concept are derived. The reference date is explicitly labelled 14 February 2027. Recharts receives matched/missing counts and uses CSS variables for its segments. A visible ratio and percentage explain the chart without relying on colour.

## Hands-on exercises

1. Change `--radius-card` to 12px. Review both pages and restore it.
2. Add a fictional drive to demoData. Observe the eligible metric and table pagination.
3. Add a ghost button to the showcase that displays an explanatory toast.
4. Add a placeholder navigation item with a Lucide icon.
5. Navigate the showcase with Tab, open a dialog, cycle focus and dismiss with Escape.
6. Select System appearance and change the operating system theme.
7. Build the app and open `/preview/student` on port 4173. Explain why it is unavailable.

## Interview prompts

- What is the difference between props and state?
- When would you use Context rather than pass a prop?
- Why use semantic CSS variables instead of hardcoded colour values?
- How does CSS Grid differ from Flexbox in this layout?
- Why do modals need focus restoration as well as focus containment?
- Why is the role preview not authorization?
- What does a production build remove when `import.meta.env.DEV` is false?
- Why is client-side form validation not a substitute for server validation?

Suggested answers: props are caller inputs; state is component memory. Context serves distant consumers of shared state. Semantic tokens centralize meaning and themes. Grid manages two-dimensional layouts, while Flexbox fits one-dimensional groups. Focus restoration preserves a user's position. Only backend permissions can authorize resource access. Build-time constants enable dead-code elimination. Browser code can be bypassed.
