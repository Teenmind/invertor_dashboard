# Inverter Monitor

React dashboard for normalized inverter snapshots from the separate datalogger backend. It can submit a manual outage-energy estimate, but has no inverter protocol or control functionality.

## Development

Agents and contributors: use the [dashboard design system](docs/design-system.md) when changing pages, controls, dialogs, or theme styles.

Requirements: Node.js 22.12+ and npm.

```sh
npm install
npm run dev
```

On Windows PowerShell, if `npm` fails because script execution is disabled, use `npm.cmd install` and `npm.cmd run dev` instead. This invokes the Windows command shim without changing PowerShell's execution policy.

Run the backend separately with `node bin/serve-readings.cjs`, or click **Start local backend** in the development dashboard when it is offline. That button launches the sibling `invertor_datalogger` checkout; set `INVERTER_BACKEND_DIR` before starting Vite if yours is elsewhere. Vite proxies `/api` to `http://127.0.0.1:8080`. No demo readings are substituted when the backend is unavailable. The start button is development-only and does not control the inverter.

Set `VITE_API_BASE_URL` to the API origin when the frontend is hosted separately. Leave it empty when the production server serves `/api` on the same origin. The API must permit browser requests from the frontend origin when hosted separately. See `.env.example`.

```sh
npm run typecheck
npm test
npm run build
```

The dashboard polls the local HTTP API every 3 seconds. This reads the backend's cached snapshot and does not trigger an inverter poll. A snapshot older than 30 seconds is marked stale. Measurement cards show only quality-OK readings with matching names and units, preferring the backend's `SMG` fields over `Alternative` fields where both exist. Missing measurements are shown as unavailable. The name matching rules are in `src/lib/measurements.ts` and should be revisited if the backend adds explicit metric identifiers.

The header has three tabs beside the app title: **System overview** prioritizes city-grid supply or the backend's fresh battery-runtime estimate, followed by key inverter readings; **Energy outlook** leads with battery/outage estimates and the manual-backfill edit dialog, followed by power-path and grid details; **Statistics** lists completed outages and backend source details. Output frequency is intentionally omitted from the overview. The sun/moon button toggles between light and dark themes and saves the choice locally; without a saved choice, the dashboard follows the OS preference. The dark theme uses neutral graphite surfaces; violet marks interactions, while green is reserved for live and saved states.

## Structure

- `src/api/`: fetch transport, Zod response schemas, and inferred API types.
- `src/hooks/`: TanStack Query hooks for independent polling and backfill mutation.
- `src/lib/`: pure formatting, validation, energy visibility, and measurement-mapping logic.
- `src/components/`: tabs, page sections, forms, and presentational cards.
- `tests/`: focused contract-boundary and outage-rule tests.

## Repository workflow

- `main` is the stable branch; `dev` is the integration branch.
- For each task, switch to `dev`, fast-forward from `origin/dev`, then create a dedicated `feature/<short-name>` branch.
- Keep commits focused and open feature pull requests against `dev` after validation. Do not push feature work directly to `dev` or `main`.
- Promote a tested `dev` state to `main` through a separate release pull request when enough changes have accumulated. Never target a feature pull request directly at `main`.

The stable [backend energy API contract](https://github.com/Teenmind/invertor_datalogger/blob/dev/docs/api/energy-contract.md) defines `/api/energy`, `/api/outage-sessions`, manual outage backfill, and recorded-gap estimates. The dashboard reports the configured power path separately from measured watts, lists completed outages, and offers manual backfill only for an active confirmed outage. A backfill requires an explicitly chosen full-battery answer; the frontend never invents missing energy measurements. Recorded gaps appear in both Energy outlook and completed-outage history. For each exact backend interval, the user can enter an approximate average from the SmartESS Load chart in kW; the UI converts it to W, previews estimated Wh, and allows replacement without double-counting. Battery SOC is not used for the energy estimate; missing or stale estimates remain unavailable instead of becoming zero. The older [backend handoff draft](./docs/backend-energy-contract.md) is retained for history.
