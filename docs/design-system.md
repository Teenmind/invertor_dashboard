# Inverter Monitor design system

The [overview](../src/components/OverviewPage.tsx) and [boiler tile](../src/components/ShellyPlug.tsx) are live. Keep the selected mode distinct from the measured relay output. Check narrow screens, both themes and the confirmation dialog when changing the layout.

Use the **System overview** as the visual reference. A reader should see what powers the house, the relevant estimate, and only then the supporting readings. Keep device controls below telemetry: a measurement is not an action.

## Palette and type

Use the tokens in [styles.css](../src/styles.css), not a parallel palette. The theme is selected by the root `data-theme` attribute; include both light and dark states, including content rendered in portals.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas / card / raised header | `#f5f7f5` / white / slate-50 | graphite-base `#171717` / graphite-surface `#262626` / graphite-raised `#303030` |
| Primary / secondary ink | inherited `#17251f` / slate-500 `#405064` | neutral-100 / neutral-400 |
| Action or selected mode | violet-700 with white text | same; violet-300 for focus on graphite |
| State | emerald for live/on; amber for an error or stale reading | matching dark surfaces and light text |

Use the inherited Inter/system stack. Page titles are 3xl semibold. Use sentence case for labels, tabular numerals for comparable values, and a smaller unit alongside the number. Keep labels legible rather than fading them out. Target [4.5:1 for ordinary text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [3:1 for essential control indicators](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Always pair state colors with words.

## Choose the right primitive

| Need | Reuse | How to compose it |
| --- | --- | --- |
| A pair of live readings | [MetricCard](../src/components/MetricCard.tsx) | Shaded header, two equal columns, visible central rule. Label above value; show a dash for missing data, never a fabricated zero. |
| Several related readings | `.ds-panel`, `.ds-panel-heading`, `.ds-reading-grid` | Put the heading first inside the padded panel. Give grid cells their own surface and padding so the gap remains a visible divider. Stack on narrow screens. See [Energy outlook](../src/components/EnergyPanel.tsx). |
| A power-flow summary | [PrimaryStatusCard](../src/components/PrimaryStatusCard.tsx) | Show a directional arrow only for confirmed flow. Put the runtime or charging headline beside its explanation, not above three more rows. Distinguish estimates from measurements. |
| Device modes | [Boiler control](../src/components/ShellyPlug.tsx) | Keep the tile one grid column wide. Show actual relay state and watts separately from Auto / On / Off. Keep the radio group keyboard-accessible and show pending feedback inside the pressed segment. |
| Backend failure | [ErrorToast](../src/components/ErrorToast.tsx) | Use dismissible amber overlays, not banners that displace controls. Keep client-side field validation next to the field. |
| Edit or confirm | Radix Dialog with `.ds-dialog`, `.ds-panel-heading`, `.ds-input`, `.ds-primary` | Provide a title, description, labelled fields, visible focus, and one primary action. Keep close/cancel distinct. Constrain height and scroll the dialog on small screens. See [gap estimate](../src/components/GapEstimateDialog.tsx). Never send a manual On command before confirmation. |

## Review a change

Check the actual page in both themes at a narrow and a wide viewport. Inspect zero, missing, stale and pending states rather than designing only for a successful reading. Tab through controls; open and dismiss dialogs without saving. Check that timestamps, ranges and long logger IDs wrap without horizontal scrolling and that errors or pending actions do not move the page. Simulate writes when verifying the UI so visual tests do not change real equipment or outage records.
