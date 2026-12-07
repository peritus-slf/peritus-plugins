# Peritus plugins

Agent plugins for Claude Code and OpenAI Codex.

## Plugins

### sharepoint-custom-intranet

Plan, build and deploy a fully custom SharePoint Online intranet: your own HTML, CSS and TypeScript with in-app subpages, running as an SPFx full-page app instead of the out-of-the-box site templates.

The skill walks through:

1. **Planning**: requirements, a reference page, user stories and journeys, and a design system or brand taken from a public website or your own files.
2. **Build**: scaffolds an SPFx web part from a worked example (news, documents, calendar, people directory, HR, IT help).
3. **Deploy**: app catalog, tenant-wide deployment, a blank host site, the app as homepage, trimmed SharePoint chrome.
4. **Verify**: walks every user journey on the live site.

Requires Node.js LTS and a SharePoint or Global admin account on the target Microsoft 365 tenant.

> The skill makes tenant-wide changes (it creates the app catalog if missing, deploys a solution to all sites, and creates a site). It lists each change and asks before making it. Try it on a test or demo tenant first.

## Install

**Claude Code**

```
/plugin marketplace add peritus-slf/peritus-plugins
/plugin install sharepoint-custom-intranet@peritus
```

**Codex**

```
codex plugin marketplace add peritus-slf/peritus-plugins
```

Then install **sharepoint-custom-intranet** from the Plugins directory in the ChatGPT desktop app.

## Licence

MIT. See [LICENSE](LICENSE).
