# Inverter Monitor

Read-only React dashboard for normalized inverter snapshots from the separate datalogger backend. No inverter protocol or control functionality lives here.

## Development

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
npm run build
```

The dashboard polls the local HTTP API every 3 seconds. This reads the backend's cached snapshot and does not trigger an inverter poll. A snapshot older than 30 seconds is marked stale. Measurement cards show only quality-OK readings with matching names and units, preferring the backend's `SMG` fields over `Alternative` fields where both exist; unknown confidence is marked unverified. Missing measurements are shown as unavailable. The name matching rules are in `src/lib/measurements.ts` and should be revisited if the backend adds explicit metric identifiers.

## Structure

- `src/api/`: API contracts, response checks, and fetch client.
- `src/hooks/`: polling and connection state.
- `src/lib/`: mapping normalized measurements to dashboard metrics.
- `src/fixtures/`: illustrative development-only data.
- `src/components/`: presentational metric card.

Feature work branches from `dev`; feature pull requests target `dev`.

The proposed grid/outage-energy backend API and its unresolved calibration inputs are in [the backend handoff contract](./docs/backend-energy-contract.md). The dashboard requests `/api/energy` alongside the existing cached endpoints. When it is unavailable, the grid/outage panel marks missing values unavailable rather than showing fictional data. Battery SOC is not used for the energy estimate; missing or stale estimates remain unavailable instead of becoming zero.
