# TransitOps — Smart Transport Operations Platform

> Built for the **TransitOps** 8-hour hackathon, extended with the **TransitOS** Mobility-as-a-Service vision for Mumbai's fragmented public transport network.

TransitOps is a single-page, state-driven operations console that replaces manual logistics spreadsheets with a visually rich, offline-ready dashboard. It manages the full lifecycle of transport operations — vehicles, drivers, dispatch, maintenance, expenses, and analytics — while enforcing business rules and layering on a **MaaS mobility network** with account-based ticketing and a trustless settlement ledger.

The entire application runs client-side in React with local `useState` (no backend, no database) — an "offline-first" prototype that mirrors the TransitOS architecture.

---

## Highlights

### Fleet Operations
- **Authentication + RBAC** — email/password login gating four roles (Fleet Manager, Driver, Safety Officer, Financial Analyst), each with a filtered workspace.
- **Dashboard KPIs** — Active Vehicles, Drivers On Duty, Active Trips, Fleet Utilization, plus a unified **Enterprise Revenue** merging fleet and network income.
- **Vehicle Registry** — multi-modal fleet (Road, Bus, Rail, Air) with mode filters, search, and sortable columns.
- **Driver Management** — safety scores, license category/expiry/contact, and Women-Safety certification.
- **Trip Management** — dispatch with full validation (capacity, availability, expired-license and suspended-driver blocks), auto status transitions, completion, and **cancellation with reason-based refunds**.
- **Maintenance** — opening a log moves a vehicle to *In Shop* and out of the dispatch pool; closing restores it.
- **Fuel & Expense** — per-vehicle operational cost rollups (fuel + maintenance + other).
- **Compliance (Safety Officer)** — license-expiry KPIs, renewal reminders with email actions, and a driver compliance register.
- **Reports & Analytics** — fuel efficiency, Vehicle ROI, fleet utilization, net margin, charts, and **CSV + PDF export**.

### Mobility Network — MaaS (ported from the TransitOS FastAPI/Streamlit project)
- **Mobility Mesh** — a live SVG map of Mumbai with real station coordinates, density-coloured journey arcs, station nodes, and a commuter traffic simulation.
- **Ticketing (ABT)** — station-to-station booking with live haversine fare and settlement preview.
- **Trustless Settlement Ledger** — per-operator revenue split (Railways / MMRDA / BEST / TransitOS), batch/Merkle summary, blockchain-style tx hashes, and CSV export.

### Business rules enforced
- Unique vehicle registration; Retired / In Shop vehicles hidden from dispatch.
- Expired-license or Suspended drivers cannot be assigned.
- A vehicle/driver already *On Trip* cannot be reassigned.
- Cargo weight must not exceed vehicle capacity.
- Dispatch → both *On Trip*; Complete / Cancel → both *Available*.
- Active maintenance → *In Shop*; closing → *Available* (unless Retired).

---

## Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS** (via CDN) — dark glassmorphism UI modelled on modern macOS / premium POS software
- Zero backend — all state and logic (fares, settlement splits, ROI, hashing) run in the browser

---

## Getting Started

```bash
# install dependencies
npm install

# start the dev server (http://localhost:5173)
npm run dev

# production build
npm run build && npm run preview
```

### Demo login
Use the login screen to pick a role, then sign in with password **`transit`** (or click *Quick demo login*). Each role reveals a different set of modules.

---

## Project Structure

```
.
├── index.html          # HTML shell + Tailwind config + print styles
├── src
│   ├── main.jsx        # React entry
│   └── App.jsx         # Entire application (single-file component)
├── vite.config.js
└── package.json
```

---

## Roles & Access

| Role | Modules |
|------|---------|
| **Fleet Manager** | Full access |
| **Driver** | Dashboard, Vehicles, Drivers, Trips, Mesh, Ticketing |
| **Safety Officer** | Dashboard, Drivers, Compliance, Trips |
| **Financial Analyst** | Dashboard, Expenses, Reports, Settlement |

---

*Prototype built as a hackathon deliverable. Data is mock/seeded and resets on reload.*
