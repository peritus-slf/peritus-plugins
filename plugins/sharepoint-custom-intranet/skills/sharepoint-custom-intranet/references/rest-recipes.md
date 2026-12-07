# REST recipes (run in the signed-in browser)

Run each snippet from a page **on the tenant** (any `https://<tenant>.sharepoint.com/...` page), in the browser devtools console or through an agent's JavaScript tool. The calls use the admin's existing session: no app registration or token handling, and nothing leaves the tenant origin.

Set these first:

```js
const ROOT = 'https://contoso.sharepoint.com';           // tenant root
const CATALOG = ROOT + '/sites/appcatalog';               // from R1
const SITE = ROOT + '/sites/intranet-demo';               // host site
const H = { Accept: 'application/json;odata=nometadata' };
const digestFor = async (web) =>
  (await fetch(web + '/_api/contextinfo', { method: 'POST', headers: H }).then(r => r.json())).FormDigestValue;
```

## R1. Does the tenant app catalog exist?

```js
await fetch(ROOT + '/_api/SP_TenantSettings_Current', { headers: H }).then(r => r.json());
// { CorporateCatalogUrl: null } → no catalog yet (create it in the admin center)
```

## R2. Upload and deploy the .sppkg

An agent cannot drive the OS file picker. Inject a file input instead, hand the file to it with the agent's file-upload tool, then post the bytes:

```js
// a) on a page in the app catalog site
const i = document.createElement('input');
i.type = 'file'; i.id = 'pkgUpload'; i.setAttribute('aria-label', 'sppkg upload');
i.style.cssText = 'position:fixed;top:4px;left:4px;z-index:99999';
document.body.appendChild(i);
// b) put the .sppkg into #pkgUpload (agent file-upload tool, or click it as a human)
```

```js
// c) verify, add, deploy
const EXPECTED_SHA256 = '<shasum -a 256 output>';
const FILE = 'intranet-home.sppkg';
const buf = await document.getElementById('pkgUpload').files[0].arrayBuffer();
const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))]
  .map(b => b.toString(16).padStart(2, '0')).join('');
if (sha !== EXPECTED_SHA256) throw new Error('hash mismatch ' + sha);

const d = await digestFor(CATALOG);
const added = await fetch(`${CATALOG}/_api/web/tenantappcatalog/Add(overwrite=true,url='${FILE}')`,
  { method: 'POST', headers: { ...H, 'X-RequestDigest': d }, body: buf }).then(r => r.json());

await fetch(`${CATALOG}/_api/web/tenantappcatalog/AvailableApps/GetById('${added.UniqueId}')/Deploy`, {
  method: 'POST',
  headers: { ...H, 'Content-Type': 'application/json;odata=nometadata', 'X-RequestDigest': d },
  body: JSON.stringify({ skipFeatureDeployment: true })
});

await new Promise(r => setTimeout(r, 3000));
const app = await fetch(`${CATALOG}/_api/web/tenantappcatalog/AvailableApps/GetById('${added.UniqueId}')`,
  { headers: H }).then(r => r.json());
({ deployed: app.Deployed, version: app.AppCatalogVersion, error: app.ErrorMessage });
// expect { deployed: true, version: '<your version>', error: 'No errors.' }
```

## R3. Create the host site (blank communication site)

```js
const me = await fetch(ROOT + '/_api/web/currentuser?$select=Email', { headers: H }).then(r => r.json());
const status = await fetch(`${ROOT}/_api/SPSiteManager/status?url='${encodeURIComponent(SITE)}'`,
  { headers: H }).then(r => r.json());
if (status.SiteStatus === 2) throw new Error('site already exists, pick another URL or reuse it');

const d = await digestFor(ROOT);
await fetch(ROOT + '/_api/SPSiteManager/create', {
  method: 'POST',
  headers: { ...H, 'Content-Type': 'application/json;odata=nometadata', 'X-RequestDigest': d },
  body: JSON.stringify({ request: {
    Title: 'Contoso intranet',
    Url: SITE,
    Lcid: 1033,                                              // fixed forever
    Description: 'Custom intranet (SPFx demo)',
    WebTemplate: 'SITEPAGEPUBLISHING#0',                     // communication site
    SiteDesignId: 'f6cc5403-0d63-442e-96c0-285923709ffc',    // Blank design
    ShareByEmailEnabled: false,
    Owner: me.Email
  } })
}).then(r => r.json());
// expect SiteStatus: 2 and SiteUrl
```

## R4. Single-part app page as homepage

Run on a page inside `SITE`. `WEBPART_ID` is the `id` in the web part's manifest.

```js
const WEBPART_ID = '<manifest id>';
const PROPS = { companyName: 'Contoso', tagline: 'Everything staff need, in one place.' };
const d = await digestFor(SITE);
const P = { ...H, 'Content-Type': 'application/json;odata=nometadata', 'X-RequestDigest': d };

const page = await fetch(SITE + '/_api/sitepages/pages', {
  method: 'POST', headers: P,
  body: JSON.stringify({ PageLayoutType: 'SingleWebPartAppPage', PromotedState: 0 })
}).then(r => r.json());

const inst = crypto.randomUUID();
const canvas = [{
  controlType: 3, displayMode: 2, id: inst,
  position: { zoneIndex: 1, sectionIndex: 1, controlIndex: 1, sectionFactor: 12, layoutIndex: 1 },
  webPartId: WEBPART_ID, emphasis: {},
  webPartData: {
    id: WEBPART_ID, instanceId: inst, title: 'Intranet home', description: '',
    serverProcessedContent: { htmlStrings: {}, searchablePlainTexts: {}, imageSources: {}, links: {} },
    dataVersion: '1.0', properties: PROPS
  }
}];

await fetch(`${SITE}/_api/sitepages/pages(${page.Id})/SavePageAsDraft`, {
  method: 'POST', headers: P,
  body: JSON.stringify({ Title: 'Home', CanvasContent1: JSON.stringify(canvas), LayoutWebpartsContent: '[]', BannerImageUrl: '' })
});
await fetch(`${SITE}/_api/sitepages/pages(${page.Id})/Publish`, { method: 'POST', headers: P });

const pg = await fetch(`${SITE}/_api/sitepages/pages(${page.Id})?$select=Url`, { headers: H }).then(r => r.json());
await fetch(SITE + '/_api/web/rootfolder', {
  method: 'POST', headers: { ...P, 'X-HTTP-Method': 'MERGE', 'IF-MATCH': '*' },
  body: JSON.stringify({ WelcomePage: pg.Url })               // e.g. 'SitePages/Home.aspx'
});
```

The page's file name comes from its title. If a page with that name already exists, SharePoint picks another name, so read `pg.Url` back rather than assuming it.

## R5. Trim the site chrome

```js
const d = await digestFor(SITE);
await fetch(SITE + '/_api/web', {
  method: 'POST',
  headers: { ...H, 'Content-Type': 'application/json;odata=nometadata', 'X-RequestDigest': d,
             'X-HTTP-Method': 'MERGE', 'IF-MATCH': '*' },
  body: JSON.stringify({ HeaderLayout: 3, HideTitleInHeader: true, QuickLaunchEnabled: false, FooterEnabled: false })
});
// HeaderLayout: 1 standard, 2 compact, 3 minimal, 4 extended
```

## R6. Check the live-data queries

These are the queries the template web part makes. Both must return HTTP 200; an empty `value` just means the site has no news or documents yet.

```js
const rel = new URL(SITE).pathname;
const news = await fetch(`${SITE}/_api/web/GetList('${rel}/SitePages')/items?$select=Title,FirstPublishedDate&$filter=PromotedState eq 2&$top=3`, { headers: H });
const docs = await fetch(`${SITE}/_api/web/GetList('${rel}/Shared Documents')/items?$select=FileLeafRef,Modified&$filter=FSObjType eq 0&$top=5`, { headers: H });
({ news: news.status, docs: docs.status });
```
