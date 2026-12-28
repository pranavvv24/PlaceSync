# PlaceSync design system — Phase 2A foundations, Phase 2F refinements

Phase 2F Batch 1 refines shared tokens, controls and shells only. Dashboard restructuring, role-specific workflows, officer Phase 2D completion and backend authorization are **not** part of this batch. See [Batch 1 progress](plans/phase-2f-progress.md) and [approved scope](plans/phase-2f-plan.md).

Batch 2 applies those foundations to the **student portal only**. Lead with the next actionable opportunity and preparations, not a wall of metrics; use numbered counts for facts, named stages for non-linear recruitment and a clearly labelled ratio for skill comparison. Keep filtering compact on phones without removing the underlying URL query controls. Place verified data and hypothetical inputs in separate sections. See [student route guide](student-portal.md) and [Batch 2 evidence](plans/phase-2f-progress.md); officer and recruiter redesign remains outside this batch.

Batch 3 applies the same shared foundations to the **development-only officer presentation**. Group navigation around student administration, companies/drives, recruitment, policy/insights and communication; keep the action queue before secondary counts. Use captioned data tables with contained horizontal scrolling, visible labelled filters, explicit status text, named decision controls, record totals and a reset action. Do not invent statistics or working forms for disconnected routes. Show exact denominators and separate offers issued from distinct recipients and accepted placements. See [officer route guide](officer-portal.md) and [Batch 3 evidence](plans/phase-2f-progress.md); this is not officer Phase 2D sign-off.

Batch 4 applies these same primitives to the **development-only recruiter portal**. Put a company-scoped next action ahead of metrics; use a compact 12-column summary only when the width fits. Name every pipeline stage from its drive, distinguish shortlist/assessment/offer counts from sequential conversion, and keep row actions with their authorized application. Pair a rejection reason with its explicit action; separate that form from bulk selection. Group draft fields by the actual supported command, not an invented multi-step editor. Keep report type, selected-column count, results and export visible before optional secondary filters on phones; disclosure changes presentation, not the filtered projection. See [recruiter guide](recruiter-portal.md) and [Batch 4 browser evidence](plans/phase-2f-progress.md).

Batch 5 consolidates **three role dashboards** without replacing their information hierarchy. Use `WorkspacePage` for headers, `BentoGrid`/`MetricCard` for responsive summaries and `DashboardSections` only for visually consistent role-supplied actions and activity. An 8:4 student opportunity/readiness row and four 3-column desktop metrics fit the current data; officer and recruiter keep task queues above compact counters. At 640–1279px the `span-3` KPI cards take six columns each; at ≥1280px they take three. Hide zero pending actions, not actual zero metrics; use a clear empty action state. Render only real upcoming scheduled events, real domain counts and known compensation units. Avoid a chart when current records support only a named count table. See [dashboard architecture and denominators](dashboard-design.md).

Batch 6 relies on browser evidence, not only no-overflow assertions: a visually clipped 320px public brand passed `scrollWidth` but required a compact variant. Keep the full public wordmark above 359px; disclose nonessential officer filters on phones without losing their selection summary or pushing the first name off-screen. Tables with four or more columns show a scroll cue and scroll horizontally within their own region below 640px rather than hiding row actions. Shared modal headings retain a close button while long bodies scroll. See [responsive guide](responsive-design.md) and [matched Edge gallery](plans/phase-2f-progress.md).

Batch 7 audits actual computed contrast and accessible interactions rather than adding another theme provider. Light secondary text now clears 4.5:1 on both alternate and Indigo-soft surfaces; the skill donut's secondary arc clears 3:1 in both themes. Recharts keyboard surfaces are named instead of hidden from assistive technology, with exact text/table counterparts. Recruiter pipeline row buttons/checkboxes include application identity, and changing student comparison summaries have polite announcements. The existing pre-paint script, provider, `placesync.theme`, dialog, menu, form and reduced-motion conventions remain. See [theme architecture and measured ratios](theme-system.md), [accessibility patterns and limitations](accessibility.md) and [Batch 7 Edge findings](plans/phase-2f-progress.md).

Batch 8 audits the actual route/component matrix rather than treating this visual system as a business-completion claim. The [route inventory](frontend-route-inventory.md) and [architecture guide](frontend-architecture.md) map shared components to 69 canonical page templates; the [final gallery index](screenshots/phase-2f/final/index.md) is valid only after its Edge capture test runs. Officer import, policy, announcement and academic synchronization remain blocked separately from design consistency.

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

Modern Bento for summaries; structured tables for records. Midnight Indigo primary (#4F46E5), Inter Variable, 4px spacing base, 20–24px panel padding, 14px panels, 8px controls, 248/76px sidebar and a drawer below 1024px. Shared `--content-gutter` is 16px below 640px and 32px otherwise; `--content-max` bounds the reading area. At 640px, compact panels may share a row; at 1024px, the 12-column grid supports 4/6/8-column spans, with 3-column spans at ≥1280px. Mobile reading order follows DOM order.

Batch 1 changed dark mode from a single black canvas/panel/input to restrained near-black layers (`--canvas`, `--surface`, `--surface-alt`, `--surface-elevated`, `--input`); the light brand remains unchanged. Theme aliases such as `--background`, `--foreground`, `--border` and `--focus-ring` point to the existing semantic sources, not another palette. Type roles include page, section, card, body, label, support and caption. Shared controls use 44px minimum height; short metadata alone uses caption size. Overlays, not ordinary panels, carry elevation. The existing 12-column grid does **not** assign spans to dashboards automatically.

Brand: the original SVG in `frontend/public/favicon.svg` combines two open-book pages with an upward connecting path. `Brand.jsx` uses this same asset in full and compact modes. Inter is locally bundled by `@fontsource-variable/inter` under its OFL license (included in the installed package). No external font request is required at runtime.

## File responsibilities

```text
frontend/
├── public/
│   ├── favicon.svg                  Brand source and favicon
│   └── theme-init.js                Pre-paint appearance
├── playwright.config.js             Browser test configuration
├── tests/design.spec.js             Theme, controls, responsive and health checks
├── tests/phase-2f-batch1.spec.js     Three shells, drawer reachability, screenshot evidence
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
    │   │   ├── AppShell.jsx          Development preview shell
    │   │   ├── WorkspaceFrame.jsx    Shared student/officer/recruiter shell and drawer
    │   │   ├── {Student,Officer,Recruiter}Layout.jsx  Role menus and header actions
    │   │   └── SidebarNavItem.jsx    Active links and collapsed tooltips
    │   ├── shared/
    │   │   ├── Brand.jsx
    │   │   ├── ThemeSwitcher.jsx
 │   │   ├── WorkspacePage.jsx     Reused workspace heading/intro wrapper
 │   │   ├── DashboardSections.jsx  Scoped action/activity row presentation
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

Dark appearance uses stepped near-black page, panel, input and elevated-overlay surfaces. Neutral borders distinguish regions; indigo remains the action and focus accent. Before/after Edge captures live in `docs/screenshots/phase-2f/batch-1/{before,after}/`; the after gallery also includes three scrolled mobile drawer captures.

### Colours

Edit `src/styles/theme.css`. Update `--brand`, `--brand-hover`, `--brand-pressed`, `--brand-text`, `--brand-soft`, `--accent`, `--focus` and chart colours as a coordinated palette. Then check both themes and run the contrast test. Keep the favicon's palette synchronized separately.

### Typography, spacing and shape

Adjust `--text-page`, `--text-section`, `--text-card`, `--text-body`, `--text-label`, `--text-support`, `--space-card`, `--space-grid`, `--content-gutter`, `--radius-card` and `--radius-control`. The font family is defined in `@theme inline`; its files are imported in index.css. Tailwind spacing uses the 4px base. `WorkspacePage` accepts `title`, `intro`, `context`, optional `action` and `children`; role wrappers reuse it without changing route behavior.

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

`open` is owned by the page. Dialog receives it as a prop and calls `onClose` to request a change. No global state is needed for an isolated dialog. The same native dialog hosts the drawer. Its navigation region scrolls independently, while the appearance and account controls stay reachable even on a short viewport. Collapsed-sidebar labels use a focusable trigger and a viewport-clamped tooltip that dismisses with Escape.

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

`demoData.js` supplies fictional companies, drives, applications, interviews and skills for the **Phase 2A preview**. The interactive role workspaces use their own development-only shared synthetic state. The reference date is explicitly labelled 14 February 2027. Recharts receives matched/missing counts and uses CSS variables for its segments. A visible ratio and percentage explain the chart without relying on colour.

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
