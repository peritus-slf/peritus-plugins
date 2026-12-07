# sharepoint-custom-intranet

Plan, build and deploy a fully custom SharePoint Online intranet with your own HTML, CSS and TypeScript, running as an SPFx full-page app instead of the out-of-the-box site templates.

The skill starts with a planning interview (requirements, a reference page, user stories and journeys, a design system or brand). It then builds the SPFx web part from a worked example with in-app subpages: news, documents, calendar, people directory, HR and IT help. It deploys to your tenant, publishes the app as a site homepage, and walks every user journey to verify it.

Install in Claude Code:

```
/plugin install sharepoint-custom-intranet --marketplace peritus-slf/peritus-plugins
```

Then ask your agent something like *"Build us a custom SharePoint intranet"* to start.

**Requirements:** Node.js LTS, and a SharePoint or Global admin account on the target Microsoft 365 tenant.

**Tenant changes:** the skill may create the tenant app catalog, deploys a solution to all sites, and creates a host site. It lists each change and asks before making it. Try it on a demo tenant first.
