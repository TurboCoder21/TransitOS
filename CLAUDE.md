# TransitOps — Hackathon Project Guide

## What we're building
**TransitOps** — a Smart Transport Operations Platform prototype for an 8-hour hackathon.
It replaces manual logistics spreadsheets with a state-driven operations dashboard.

**This is a FRONTEND-ONLY prototype.** No backend, no database, no API routing, no Python.
All data lives in React local state (`useState`) seeded from mock data.

## Decisions locked for this session
- **Scope:** TransitOps dashboard only (NOT the TransitOS mobile/blockchain abstract).
- **Tech:** Single-file React component + Tailwind CSS. Inline Tailwind classes. No extra libraries unless essential.
- **Feature target:** Core 3 views first, working end-to-end, before anything else:
  1. **Dashboard KPIs** — Active Vehicles, Drivers On Duty, Fleet Utilization (%), computed from state.
  2. **Asset Management** — vehicle + driver lists with colored status indicators (green = Available, yellow = In Shop, blue = On Trip, red = Suspended/Retired).
  3. **Dispatch Control** — form/modal to pick an Available driver + Available vehicle, enter cargo weight, dispatch → flips both to "On Trip" in local state.
- **Workflow:** Build in prioritized phases. Ship a stable core first, then layer features. Minimal chatter, no re-explaining prior context.

## Design directives (critical — the UI is the score)
Model directly after modern macOS/iOS minimalism / premium POS software. Reference vibe: dark glassmorphism.
- Frosted glass (`backdrop-blur`), soft structural shadows, highly rounded corners (`rounded-2xl`).
- Sophisticated palette, sharp high-contrast text. Sleek left sidebar nav, clean header, well-padded data cards/tables.
- Must look like a high-end native desktop app, not a generic template.

## Business rules that must hold in the UI
- Registration numbers unique.
- Retired / In Shop vehicles never appear in dispatch selection.
- Expired-license or Suspended drivers cannot be dispatched.
- Already-"On Trip" driver/vehicle cannot be dispatched again.
- Cargo weight must not exceed vehicle max capacity.
- Dispatch → vehicle + driver become "On Trip". (Complete → back to Available; Cancel dispatched → Available.)
- Maintenance record → vehicle becomes "In Shop", hidden from dispatch. Close → Available (unless Retired).

## Status color legend
- Available = green · On Trip = blue · In Shop = yellow · Suspended/Retired = red

## Mock data (initialize state from this)
Vehicles: V-01 Tata Ace (750kg, Available), V-02 Mahindra Bolero (1200kg, Available), V-03 Ashok Leyland Dost (1500kg, On Trip), V-04 Tata Intra (1000kg, In Shop).
Drivers: D-01 Ramesh Kumar (98, Available), D-02 Suresh Singh (92, Available), D-03 Amit Patel (100, On Trip), D-04 Vikram Desai (85, Suspended).
Trips: T-1001 Andheri East → BKC, V-03 / D-03, 1400kg, Dispatched.

## Backlog (only after core 3 are solid)
- Maintenance + Fuel/Expense tracking with per-vehicle cost rollups.
- Reports & Analytics: fuel efficiency (dist/fuel), fleet utilization, Vehicle ROI, charts, CSV export.
- Dark-mode toggle, filters, search, sorting.

---

## CRITICAL INSTRUCTION FOR ALL GIT COMMITS
For the duration of this entire session, whenever a git commit is executed, strictly adhere to the following:
- **NEVER** append or include the `Co-authored-by: Claude <noreply@anthropic.com>` trailer or any variation of it.
- Do **not** mention AI, Claude, Anthropic, or any automated generation in the commit message or description.
- Write clean, standard, human-like commit messages using **conventional commit** formatting (e.g., `feat: add initial UI layout`, `fix: resolve state update bug`).
