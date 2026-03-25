# TaskFlow — UI/UX Redesign + First-Time Demo Task

## Current State
TaskFlow is a fully functional task manager with Internet Identity auth, CRUD tasks, blocked-by relationships, debounced search, status/sort filters, slide-in form panel, and draft persistence. The UI uses Plus Jakarta Sans, a teal primary (#0E7C86), light grey background, and Material 3-inspired card layout. Tasks are fetched from a Motoko backend. The empty state shows a placeholder with an "Add New Task" button.

## Requested Changes (Diff)

### Add
- **Demo task onboarding**: When a user's task list loads empty (first visit), display one visually distinct demo/welcome task card that is local-only (not persisted). The card should have a "👋 Welcome to TaskFlow" title, a helpful subtitle, and a dismiss/"Got it" button that removes it from view. Store dismissal in `localStorage` so it only shows once per browser.
- **Visual overhaul**: New design direction — dark navy/slate background with vibrant indigo-violet primary, warm amber accent, Bricolage Grotesque display font for headings, Figtree for body text.
- **Enhanced task cards**: Colored left-border accent per status (indigo = in progress, green = done, slate = to do), subtle gradient on hover, priority-like visual weight.
- **Improved header**: Gradient logo mark, user avatar chip with principal, cleaner nav.
- **Login screen upgrade**: Full-screen split or centered hero with gradient background, bold headline, feature bullet list.
- **Stats bar**: Below the page title, show 3 inline stat pills: total tasks, in-progress count, done count.

### Modify
- `index.css`: Completely replace color tokens with new dark-mode-first palette (deep navy background, card surfaces slightly lighter, indigo primary, amber accent).
- `tailwind.config.js`: Add Bricolage Grotesque display font, Figtree body font; update box-shadow tokens for darker theme.
- `App.tsx`: Upgrade login screen design.
- `TaskList.tsx`: Add stats bar, integrate demo task display logic.
- `TaskCard.tsx`: Status-colored left border, improved layout, hover gradient effect.

### Remove
- Google Fonts import for Plus Jakarta Sans (replace with local Figtree + Bricolage Grotesque from `/assets/fonts/`).

## Implementation Plan
1. Update `index.css` with dark navy OKLCH palette — background ~oklch(0.18 0.02 255), card ~oklch(0.22 0.02 255), primary indigo ~oklch(0.58 0.22 272), amber accent ~oklch(0.78 0.15 65).
2. Update `tailwind.config.js` to register Bricolage Grotesque (display) and Figtree (sans).
3. Redesign `App.tsx` login screen: gradient hero bg, feature highlights.
4. Add demo task logic in `TaskList.tsx`: after tasks load and array is empty, check `localStorage` for `taskflow_demo_dismissed`. If not set, inject a fake demo task object into local display state (not sent to backend). Show a special demo card with a dismiss button.
5. Upgrade `TaskCard.tsx` with status left border colors, hover gradient, better typography.
6. Add stats bar in `TaskList.tsx` between page title and filter row.
