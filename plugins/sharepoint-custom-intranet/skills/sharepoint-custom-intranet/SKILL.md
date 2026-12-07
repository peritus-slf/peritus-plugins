---
name: sharepoint-custom-intranet
description: Plan, build and deploy a fully custom-designed SharePoint Online intranet (your own HTML, CSS and TypeScript with in-app subpages, not the out-of-the-box site templates) as an SPFx single-part app page on a Microsoft 365 tenant. Starts with a planning phase (requirements, a reference page, user stories and journeys, a design system or brand sourced from a public site or files), then scaffolds the SPFx web part, packages it, deploys it tenant-wide, creates a host site, publishes the app as the homepage, trims SharePoint chrome and verifies every route. Use when someone wants a custom or branded SharePoint intranet, a custom HTML site in Microsoft 365, an SPFx demo, or "SharePoint without the boilerplate".
---

# SharePoint custom intranet (SPFx full-page app)

Modern SharePoint will not render a plain `.html` file. A file uploaded to a library downloads instead of rendering, the Script Editor web part is gone, and the Embed web part only shows an iframe. The supported way to put your own HTML/CSS/JS on a SharePoint page is a **SharePoint Framework (SPFx) web part**, shown as a **single-part app page**: the page body is your web part and nothing else.

This skill produces:

- a `PLAN.md` the user signed off: requirements, user journeys, site map, design tokens;
- an SPFx solution (`.sppkg`) with one no-framework web part that renders a whole intranet with **hash-routed subpages** (`#/frettir`, `#/skjol`, ...), reading live SharePoint data where it exists;
- a host communication site with a blank design, whose homepage is that web part;
- a trimmed site header so the custom design carries the page.

A worked example (an Icelandic employee intranet for a fictional company, with seven subpages) lives in `templates/`. Treat it as a starting point: the plan decides what stays.

## Phase 1: Plan with the user (don't skip)

Run the interview in `references/planning.md`, one topic at a time, and write the answers into `PLAN.md` in the project as you go:

1. **Requirements.** Purpose (demo, pilot or production), audience and devices, must-have sections, which data is live and which is sample, admin access, language, accessibility, deadline.
2. **Reference page.** Ask whether there is a site or intranet they like. Open a public link and screenshot it; for anything behind a login, ask for screenshots instead of credentials. Record concrete layout decisions to borrow.
3. **User stories and journeys.** Drill for 4–8 stories ("As a … when … I want … so that …"), covering a normal morning, day one, mobile, a manager, the content owner, and something going wrong. For each, map the steps a user *might* take and the step they *should* be directed to (FAQ before ticket, status before support request). Derive the **site map** (routes) from the journeys.
4. **Design system.** Ask whether they use a named framework (Fluent UI 2 is the natural Microsoft 365 default), have a **public website** to pull colours, logo and fonts from (extract them, show swatches, check font licences), or have **files** to upload or point to (brand guide, tokens JSON, Figma export, logo SVGs). Produce a tokens table.
5. **Sign-off.** Show `PLAN.md` (TL;DR, requirements, journeys, site map, tokens, data sources, tenant changes, open questions) and get an explicit go.

Then list the tenant changes you will make and get an explicit yes for each:

| Change | Scope | Reversible |
|---|---|---|
| Create the tenant app catalog (only if missing) | Tenant-wide, one-time; creates `/sites/appcatalog` | Effectively permanent; harmless |
| Upload and deploy the `.sppkg` with `skipFeatureDeployment: true` | Web part becomes available on every site | Yes: retract and delete in the app catalog |
| Create the host site | One new site | Yes: delete the site |

Never stop, delete or reconfigure anything else on the tenant.

## Prerequisites

- Node.js LTS in the range the current SPFx generator accepts (`npm view @microsoft/generator-sharepoint version engines`; SPFx 1.24 accepts Node 22, 24 or 26).
- A browser signed in to the tenant as an admin. Every REST call in `references/rest-recipes.md` runs **in that browser session**, from a page on the tenant, so no app registration, certificate or Entra consent is needed.
- If you drive the browser as an agent: you cannot operate native OS file pickers. Use the injected file-input technique in recipe R2.

## Phase 2: Build

### 1. Check the app catalog

Run recipe **R1**. If `CorporateCatalogUrl` is `null`, there is no tenant app catalog. Once approved: SharePoint admin center → **More features** → **Apps** → **Open**. Provisioning takes a few minutes; build meanwhile. Done when R1 returns a URL.

### 2. Scaffold the SPFx project

```bash
mkdir my-intranet && cd my-intranet
npx -y -p yo@5 -p @microsoft/generator-sharepoint@<latest> yo @microsoft/sharepoint \
  --solution-name intranet-home --component-type webpart --component-name IntranetHome \
  --component-description "Custom intranet" --framework none --environment spo --skip-install
cd intranet-home
npm install --no-audit --no-fund
npm install --save-exact @microsoft/sp-http@<same SPFx version>
```

### 3. Drop in the templates

| Template | Destination (`src/webparts/intranetHome/`) |
|---|---|
| `templates/IntranetHomeWebPart.ts` | `IntranetHomeWebPart.ts`: shell, router, views, behaviour, live data |
| `templates/content.ts` | `content.ts`: all text, navigation and sample data |
| `templates/IntranetHomeWebPart.module.scss` | `IntranetHomeWebPart.module.scss`: `// BRAND` block at the top |
| `templates/mystrings.d.ts`, `templates/en-us.js` | `loc/` |

Then apply the plan:

- **Brand**: put the tokens table into the `// BRAND` SCSS variables. For a custom font, either `@import` its CSS (Google Fonts works) or ship the files as assets; otherwise keep the system stack.
- **Content**: rewrite `content.ts` in the user's language. Keep sample data obviously fictional and keep the "sample data" badge, so viewers can tell it from live data.
- **Routes**: make `NAV` and the `switch` in `render()` match the site map. Remove routes no journey uses.
- **Journeys**: put each journey's entry point on the home page (a quick link, a "see all →" link or a panel), and place the "steer them here" element first on the target page.
- **Live data**: `_loadNews()` reads promoted news pages from `SitePages`, and `_loadDocs()` reads `Shared Documents`; both fall back to sample data. Add sources the same way (`spHttpClient` for SharePoint lists, `msGraphClientFactory` for Graph, which needs API permissions approved in the admin center).
- Escape every dynamic value with `escape()` before it goes into `innerHTML`.

**How the subpages work.** The web part reads `location.hash` (`#/skjol`, `#/frettir/2`, `#/vidburdir/2027-01`), renders the matching view inside one shell (top bar, footer), and re-renders on `hashchange`. Navigation is instant, every subpage has its own shareable URL, the browser's back button works, and there is still only one SharePoint page to manage. Search boxes and filter chips filter the DOM in place (`data-item`, `data-cat`, `data-text` attributes), so typing never loses focus. To add a subpage: write a `_xyzPage()` view, add a `case` and a `NAV` entry, and add its styles.

**Manifest** (`IntranetHomeWebPart.manifest.json`): keep `"SharePointFullPage"` in `supportedHosts`, add `"supportsFullBleed": true`, and set the title and default `properties`. **Package** (`config/package-solution.json`): `"skipFeatureDeployment": true`, developer name and URL, descriptions.

### 4. Build the package

```bash
npm run build      # SPFx 1.22+ uses Heft; this builds AND packages for production
unzip -p sharepoint/solution/*.sppkg AppManifest.xml | grep -o 'Version="[^"]*"'
shasum -a 256 sharepoint/solution/*.sppkg
```

Done when the output ends with `ALL DONE!`, the manifest version matches `package-solution.json`, and you have the hash. `npm run start` serves to the hosted workbench (`<site>/_layouts/15/workbench.aspx`) for a quick look before deploying.

### 5. Deploy, create the site, publish the homepage, trim chrome

| Step | UI | REST (`references/rest-recipes.md`) | Done when |
|---|---|---|---|
| Deploy `.sppkg` | App catalog → Manage apps → Upload → Enable, "available to all sites" | **R2** (verifies hash, `Add`, `Deploy`) | `Deployed: true`, `"No errors."`, right version |
| Host site | Build → Site → Communication site | **R3** (blank design, `SITEPAGEPUBLISHING#0`) | `SiteStatus: 2` |
| Homepage | New → Page → **Apps** tab → pick web part → publish → Make homepage | **R4** (`SingleWebPartAppPage` + `WelcomePage`) | Site URL opens the app |
| Trim chrome | Change the look → Header (minimal), Navigation off, Footer off | **R5** | Only a thin logo strip remains |

Site language is fixed at creation, and not every language is available. If the page language is unsupported (Icelandic, for example), use English (1033); the web part's text is independent of the site language.

## Phase 3: Verify, then show it

- Open the site URL. The custom app should be the homepage, with the signed-in user's name in the greeting.
- **Walk every journey from `PLAN.md`** by clicking, not by typing URLs: every route renders, every "see all" and quick link lands where the journey says, search and filters change the result count, forms show their confirmation, and back and forward work. An unknown hash should show the not-found view.
- Check at phone width.
- Run R6: the live-data queries must return HTTP 200. An empty `value` means the sample fallback is showing honestly; a 4xx means the fallback is hiding a bug.
- Optionally post a news page and upload a document, then reload: that section's "sample data" badge should disappear.
- Screenshot each route for the user.

## Ship updates

Edit → bump `version` in `config/package-solution.json` (solution and feature) → `npm run build` → check the version and hash → R2 again (`overwrite=true`) → reload, hard-refreshing if the old bundle shows.

## Teardown (only on request)

Delete the host site, then retract and delete the app in the app catalog. Leave the app catalog; other solutions may need it.

## Gotchas found in practice

- **Locale formatting:** `toLocaleDateString('is-IS', ...)` came out in English on a SharePoint page. Spell out day and month names in `content.ts`.
- **CSS specificity:** a nested reset (`.app { h1, p { margin: 0 } }`) beats single-class rules. Use `:where(h1, h2, h3, p)`. Likewise, `display: grid` on list rows overrides the `hidden` attribute; add `.app [hidden] { display: none !important; }`.
- **Native file picker:** the app catalog Upload button opens an OS dialog an agent cannot drive. Use R2 with an injected `<input type=file>`.
- **Right after `Add`**, `AvailableApps` can still be empty. Deploy with the `UniqueId` that `Add` returned.
- **A new app catalog** shows `CorporateCatalogUrl: null` until provisioning finishes.
- **Stale packages:** a failed build leaves the previous `.sppkg` in place, and it deploys without complaint. Always check the version and hash after building.
- **`EPERM … unlink dist/…` in an agent sandbox:** Heft's clean step may not be allowed to delete earlier build output. Build from a fresh copy of the project in a scratch folder (symlink `node_modules`), then copy the `.sppkg` back.
- **Placeholder links:** never ship `href="#"` with `target="_blank"`; it opens a duplicate of the page. Point placeholders at a real route.
- **Theme:** the template ships its own palette and ignores SharePoint theme variants on purpose. To follow the tenant theme, read theme tokens in `onThemeChanged`.

## Files

- `references/planning.md`: the planning interview, journey and token templates, and the `PLAN.md` skeleton.
- `references/rest-recipes.md`: R1–R6, browser-console REST snippets for every tenant step.
- `templates/`: the worked example (router and views, content, styles, strings).
