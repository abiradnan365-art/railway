# Design System

## Status

Proposed UI foundation for the approved demonstration MVP. The role model and access boundaries are approved as of 4 December 2026; reusable patterns and token candidates remain proposals, not implemented styles or approved brand assets. The application remains independent and must not use Bangladesh Railway marks or imply affiliation.

## Design principles

1. **Demo clarity first:** visibly distinguish fictional schedules, fares, and availability at the point where they appear.
2. **No false transaction cues:** the journey ends with a review-completed message, not a booking/payment success state.
3. **Accessible by default:** semantic controls, keyboard operation, clear focus, meaningful labels, and WCAG 2.2 AA contrast.
4. **Mobile-first:** one clear task per screen, readable text, generous touch targets, and no horizontal page overflow.
5. **Bilingual parity:** English default; Bangla is equally complete, including errors, statuses, and the final notice once translated/approved.
6. **Privacy by design:** request only approved passenger fields, retain values only in memory for the flow, and never request payment credentials.
7. **Role boundaries (approved):** the MVP exposes only the guest Passenger flow. Operator and Admin are future scope and receive no controls or navigation until their workflows are separately approved.

## Brand and content direction

- Use a neutral product name such as “Railway Demo” until the project owner approves branding.
- Persistent badge: **INDEPENDENT DEMONSTRATION** (localized in Bangla).
- Persistent disclosure: “This is an independent demonstration, not Bangladesh Railway’s official booking service.”
- Label schedules, fares, and availability with “Sample”/“Demo” directly on cards and review summaries. Do not rely on a footer alone.
- The completion page uses the exact approved English notice:
  > Demo booking review completed. No ticket has been booked, no payment has been processed, and no reservation has been made with Bangladesh Railway.
- Use BDT/৳ for sample fares. UI must say that they are fictional and not current official fares.
- Avoid official logos, copied portal styling, official ticket imagery, ticket/booking number labels, and celebratory “confirmed” language.

## Tokens (proposed)

Tokens are semantic design values. Validate rendered states and the chosen font in implementation; these candidates are selected to support the approved contrast thresholds.

| Token | Candidate value | Use |
|---|---|---|
| `color.text.primary` | `#111827` | Main text on light surfaces. |
| `color.text.secondary` | `#374151` | Supporting text, captions, field hints. |
| `color.text.inverse` | `#FFFFFF` | Text on dark primary surfaces. |
| `color.surface.page` | `#F8FAFC` | Application background. |
| `color.surface.card` | `#FFFFFF` | Cards, fields, review panels. |
| `color.border.default` | `#64748B` | Input/card boundaries; keep decorative borders distinct from focus indication. |
| `color.brand.primary` | `#0B3A53` | Primary action, links, header accent. |
| `color.brand.primary.hover` | `#072B3D` | Hover/pressed primary action. |
| `color.focus` | `#005FCC` | High-visibility keyboard focus ring, with offset. |
| `color.status.success.text` | `#166534` | Non-transactional positive sample availability. |
| `color.status.success.surface` | `#F0FDF4` | Positive sample-availability badge background. |
| `color.status.warning.text` | `#78350F` | Demo/fictional-data warnings. |
| `color.status.warning.surface` | `#FEF3C7` | Demo labels and caution panels. |
| `color.status.error.text` | `#991B1B` | Validation and service errors. |
| `color.status.error.surface` | `#FEF2F2` | Error panel background. |
| `color.status.unavailable.text` | `#374151` | Zero sample availability. |
| `color.status.unavailable.surface` | `#E5E7EB` | Unavailable state background. |

Do not communicate availability, error, or selection by color alone; always provide text, shape, icon with accessible name, or other visible cue. Verify all foreground/background pairs and focus/selected/disabled states against WCAG 2.2 AA before release. Disabled states still require readable labels and a textual explanation.

## Typography and spacing

- Use system UI sans-serif stacks; support Bangla glyphs and test fallback rendering and line-height.
- Body text: 16 CSS px baseline; avoid dense small-print for the demo disclosure.
- Page heading: 28–36 px responsive; section headings: 20–24 px; labels: at least 16 px.
- Bangla may require increased line-height (recommended starting point: 1.6); check clipping and baseline alignment.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64 px.
- Content width: target 64–72 rem for desktop reading; mobile content uses 16–20 px gutters.
- Use consistent vertical rhythm and generous space around the persistent disclosure.

## Layout and interaction tokens

| Token | Proposed value / rule |
|---|---|
| `layout.mobileBreakpoint` | 768 px; validate against content and avoid breakpoint-specific loss of controls. |
| `layout.desktopMaxWidth` | 72 rem. |
| `radius.control` | 8 px. |
| `radius.card` | 12 px. |
| `border.control` | 1 px solid; focus ring is separate, not color-only border change. |
| `target.minimum` | 44×44 CSS px recommended for primary touch targets; never below WCAG 2.2 target-size requirements unless a documented exception applies. |
| `motion.duration` | 120–200 ms for simple state changes; honor `prefers-reduced-motion`. |
| `elevation.card` | Subtle shadow or border; do not use elevation alone to communicate selection. |

## Reusable components

| Component | Purpose and behavior |
|---|---|
| `AppHeader` | Product title, persistent demo badge, language switch. Landmark with one consistent structure. |
| `DemoDisclosure` | Persistent independence statement and point-of-use sample-data label. Includes no official branding. |
| `LanguageSwitcher` | Explicitly labeled English/Bangla control; announces changed language and preserves form state. |
| `FormField` | Visible label, optional hint, required indicator, error association via `aria-describedby`, and no placeholder-only labeling. |
| `StationSelect` | Bounded sample station choices with clear origin/destination labels and keyboard-operable native/select behavior. |
| `DateField` | Labeled date control; input and error messages use approved `Asia/Dhaka` date rules. |
| `SearchSummary` | Readable origin, destination, and date with an edit action; uses localized display-name values. |
| `JourneyResultCard` | Train identity, stations/times/duration, DEMO labels, class options, sample fares and availability. |
| `AvailabilityBadge` | Textual `Sample availability`, `Unavailable`, and positive sample count. Zero count cannot be selected. |
| `ClassOption` | Accessible radio group for classes with positive sample availability; disabled options remain visibly and programmatically unavailable. |
| `StepIndicator` | Search → Choose → Details → Review. Communicates current step with text/semantic state, not color alone. |
| `ErrorSummary` | Focusable/announced summary linking to invalid fields; use only when errors exist. |
| `LoadingStatus` | `role="status"`/polite announcement, preserves layout and prevents duplicate submission while pending. |
| `EmptyState` | Explains no fixture match (not live unavailability), preserves criteria, and provides edit-search action. |
| `ReviewSection` | Read-only summary of selected sample journey and approved passenger values, with edit actions. |
| `DemoCompletionNotice` | Exact no-booking/no-payment wording and a new-search action; never resembles ticket confirmation. |
| `AppFooter` | Repeats brief demo-only status and links only to project/privacy information if approved. |

Do not define MVP components for seat maps, seat numbers, payment cards, checkout, ticket PDFs/QR codes, Operator/Admin management pages, role management beyond the temporary dashboard demo, or booking cancellation. The Steps 1–3 account screens reuse the existing form and panel patterns; the minimal `/admin` page is only a role-enforcement demonstration. Future Operator/Admin interfaces require separate role-specific design and must not expose cross-operator or passenger/payment information by default.

### Temporary dashboard and role-assignment demo (11 December 2026)

The temporary dashboard is a non-MVP demonstration and reuses the existing visual language rather than defining a production admin system:

- A midnight control-room sidebar with cloud canvas, white cards, lime active states, and amber temporary-access warnings.
- Responsive desktop sidebar and mobile top bar/navigation; every primary action remains keyboard reachable with visible focus.
- Role badges use text plus color: Passenger, Operator, and Administrator. Legacy `user` records display as Passenger with a separate “Legacy role” label.
- The role page uses a native select with a visible label/description and a save button; pending, success, and error states are announced without moving focus unexpectedly.
- The temporary-access notice must remain visible while the page is session-required but not administrator-only.
- Planned modules appear as disabled navigation entries with a “Planned” label and must not imply working pages.
- Opening `/dashboard/roles` without a session shows a sign-in prompt instead of role data. A database failure shows a safe unavailable state.

This demo does not define or authorize the visual design of Operator, schedule, fare, availability, settings, or production user-management screens. Those require separate wireframes, accessibility review, and authorization.

## State and feedback patterns

| State | Visual treatment | Accessible behavior |
|---|---|---|
| Initial | Search form with sample-data disclosure. | Page title and first field order are predictable; no unsolicited focus movement. |
| Loading | Inline progress text/skeleton only where it preserves layout. | `aria-busy` on results region and polite status announcement; preserve inputs and prevent duplicate submits. |
| Results | Cards with repeated sample labels and a clear class choice. | Result count announced; each card heading is navigable; class group has a legend/label. |
| Empty | No-results explanation and edit-search action. | Focus heading or announce status after submit; do not announce “sold out.” |
| Zero availability | Neutral `Unavailable · 0 sample seats` label; option disabled. | Expose disabled/unavailable text and reason to assistive technology; do not rely on gray alone. |
| Validation error | Error summary plus field-level text; preserve values. | Move focus to summary on submit failure; associate message to field and set `aria-invalid`. |
| Service/rate-limit error | Non-blocking alert with retry option and retained search values. | Use `role="alert"` for actionable errors; indicate retry timing with text. |
| Final review | Read-only values and explicit sample labels. | Logical heading order; edit links/buttons return to the correct step. |
| Review complete | Calm informational confirmation of review only; exact disclaimer. | Announce completion as demo review; no success language implying reservation/payment. |

## Accessibility acceptance

- Semantic `header`, `nav` only for actual navigation, `main`, headings, `form`, `fieldset`, `legend`, buttons, and links used according to purpose.
- Every control has a persistent programmatic label; hints/errors are associated and understandable in both languages.
- Full journey is keyboard-operable with visible focus and no keyboard trap. Focus order follows the visual and task order.
- Focus indicator contrast and area are tested; focus is not hidden under sticky UI.
- WCAG 2.2 AA contrast targets: normal text ≥4.5:1; large text ≥3:1; meaningful UI components and states ≥3:1.
- Status changes are announced without moving focus unnecessarily. Reduced-motion preference is honored.
- At 200% zoom/reflow, content remains available without two-dimensional scrolling except where inherently required; test actual browser zoom in addition to the agreed viewport matrix.
- English and Bangla are marked with correct language metadata (`lang="en"` / `lang="bn"` as appropriate); mixed-language train/station labels are reviewed.
- Test keyboard-only, screen-reader labels/status, error recovery, and contrast; automated accessibility checks supplement rather than replace manual checks.

## Responsive and performance constraints

- Design/test at 320×568, 375×812, 768×1024, 1024×768, and 1440×900 CSS px unless the owner revises the approved proposal.
- Forms stack on narrow screens; cards never require side-scrolling; controls are full width when needed.
- Avoid large decorative media, third-party UI scripts, auto-playing motion, and heavy icon libraries.
- Use text-first components, CSS shapes/icons where appropriate, and optimized local assets. Preserve the mobile Lighthouse Performance ≥90 release target under the pinned test configuration.

## Open design approvals

1. Approve project display name and exact bilingual persistent disclosure.
2. Approve minimum passenger fields and when temporary values clear.
3. Approve Bangla translation of the exact final-review notice and all fixed strings.
4. Confirm route directions/intermediate-stop and date fixture coverage.
5. Confirm whether the proposed viewport matrix and 44×44 px recommended touch target fit the product.
6. Accessibility review should verify token contrast in actual rendered states and chosen fonts before implementation.
