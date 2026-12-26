# Public website and account interfaces

The public site explains the planned placement workflow. The account interfaces let a visitor try role-specific forms without making a real identity or access decision. Use fictional data. Only the theme preference is application-persisted.

## Route reference

| Address | Purpose |
|---|---|
| `/` | Landing page; `#features`, `#students`, `#institutions`, `#recruiters`, `#how-it-works` and `#faq` are direct destinations. |
| `/login` | Sign-in form, local remember-me preference, recovery and registration links. |
| `/register` | Student draft, placement officer or recruiter request. Optional `?intent=student`, `officer` or `recruiter` preselects a path. Unknown values select student. |
| `/forgot-password`, `/reset-password` | Neutral recovery feedback, reset draft and unusable link presentations. |
| `/verify-email` | Pending, verified and expired **examples**, with local resend feedback. |
| `/accept-invitation` | Fictional invited address and organization, activation draft, invalid/expired examples. |
| `/contact`, `/privacy`, `/terms` | Unsent inquiry draft and provisional legal information. |
| `/status` | Real Spring liveness request and retry. Does not prove a database query succeeded. |
| `/design-system`, `/preview/student` | Development-only workspace; its role picker changes navigation only. |
| `/student/*` | Separate development-only [student demonstration](student-portal.md). Enter from `/status`, never from a simulated login. |
| Other addresses | Branded client-side 404. Future hosting must serve the SPA entry for deep links. This is not a deployment configuration. |

## Where to start in `frontend/src/`

1. **`App.jsx` and `components/layout/PublicLayout.jsx`:** React Router matches the URL. A link changes browser history; the layout's `Outlet` renders the selected child without rebuilding the whole site. Section targets support keyboard focus. Unknown addresses use the same public fallback in both builds. `PageBoundary` covers unexpected render failures; `Suspense` covers pending module loads.
2. **`pages/public/LandingPage.jsx` and `features/public/content.js`:** the site renders a synthetic drive brief, capabilities, role benefits and FAQ with semantic markup. These records intentionally do not import the Phase 2A dataset. Customize the layout in `styles/public.css`; change shared colours in `styles/theme.css`.
3. **`components/layout/AuthLayout.jsx`:** forms share branding, a scope notice and return links. The public layout helps people discover the product, the auth layout helps them complete one task, and the development workspace demonstrates role navigation. A layout is not an access-control boundary.
4. **`pages/auth/AccessForms.jsx`, `LinkExamples.jsx`:** each page selects relevant fields. Switching onboarding path unmounts the old draft so hidden fields and passwords cannot carry into a different request. Example link states use local selection, not URL tokens.
5. **`components/shared/DraftField.jsx` and `components/ui/Forms.jsx`:** a controlled input displays a React state value; `onChange` updates that value. The shared field handles the label, unique ID, hint, error association and invalid state, so each page need not reinvent them.
6. **`features/auth/usePreviewForm.js`, `validation.js`, `PasswordPair.jsx`, `PreviewForm.jsx`:** submit prevents browser navigation, checks the active fields, focuses the first error or shows a brief local checking state followed by honest feedback. Once attempted, validation updates as the user edits. The timer is cancelled on unmount. The 12-character length rule is a demonstration, not an approved institutional policy. Login checks presence only.
7. **`features/health/useHealth.js` and `api/axiosClient.js`:** compare a real fetch and retry with a local form check. A future auth submit handler could call a feature service using the client, then map server DTO errors to existing fields. There is no auth API call now.

## Future identity and permissions

Authentication establishes identity. Authorization checks whether that identity may act on a specific resource. For example, even an authenticated recruiter should not read an applicant outside their assigned drive. Client validation helps a person correct a typo; a caller can bypass the entire page.

Future Spring services should check student institutional membership, handle address activation separately from academic verification, and require reviewed staff/recruiter requests or scoped invitations. Enforce organization and drive ownership on every protected operation. Verify invitation recipient, expiry and single use server-side; repeat input validation there and handle recovery without disclosing whether an address exists. Neither a browser role choice nor an email domain can grant privileges. The current UI does not implement sessions, password storage, uploads, delivery or account provisioning.

## Dependencies and exercises

No dependencies were added. React owns local state, React Router handles routes, semantic tokens and Tailwind handle styling, Lucide supplies icons, existing Fontsource assets supply Inter, and Playwright drives installed Edge. No chart library is needed for a two-row illustrative drive brief.

- Add an FAQ to `features/public/content.js`. Open it with Enter and Space in both themes.
- Change the provisional minimum length in `validation.js`. Check student registration, reset and invitation activation report the same rule; login should not inherit it.
- Switch from student to recruiter with an incomplete draft. Observe which fields and errors disappear. Use the network panel to compare that action with **Check again** on `/status`.

| Interview question | Suggested answer |
|---|---|
| Why not store a login draft in Context? | Other pages do not need credentials. Local state has narrower scope and is discarded when the page unmounts. |
| Why are both field errors and first-error focus useful? | The message explains the correction, while focus takes a keyboard user directly to the field requiring it. |
| Why is a hidden role menu insufficient? | An API can be called without the menu. Only the server can enforce permissions and resource ownership. |
| Why test the generated JS as well as the production 404? | A route can be unreachable while its code and fixtures still ship. A build-time conditional also removes the import. |
