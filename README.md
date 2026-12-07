# Peritus plugins

Agent plugins from [Peritus](https://peritus.is) for Claude Code and OpenAI Codex.

> **Trust before you install.** Plugins run with your agent's permissions. Read a plugin's README and files before installing or updating it.

## Plugins

<!-- plugins:start -->
| Plugin | What it does | Category | Install in Claude Code |
|---|---|---|---|
| [SharePoint Custom Intranet](plugins/sharepoint-custom-intranet) | Plan, build and deploy a fully custom SharePoint Online intranet as an SPFx full-page app. | productivity | `/plugin install sharepoint-custom-intranet@peritus` |
<!-- plugins:end -->

## Install

**Claude Code**

```
/plugin marketplace add peritus-slf/peritus-plugins
/plugin install <plugin-name>@peritus
```

Or add the marketplace, then browse it in `/plugin` → **Discover**.

**Codex**

```
codex plugin marketplace add peritus-slf/peritus-plugins
```

Then install the plugin from the Plugins directory in the ChatGPT desktop app.

## Plugin structure

```
plugins/<plugin-name>/
├── .claude-plugin/
│   ├── plugin.json      # Claude Code manifest
│   └── icon.png         # Listing icon (optional)
├── plugin.json          # Portable manifest (Codex)
├── skills/              # Skills, one folder per SKILL.md
├── README.md
└── LICENSE
```

Each plugin is listed in both `.claude-plugin/marketplace.json` (Claude Code) and `.agents/plugins/marketplace.json` (Codex).

## Plugin names are permanent

A plugin's `name` is the slug people install it under. Renaming it breaks existing installs. To change how it is labelled, edit `displayName` in `.claude-plugin/marketplace.json` instead.

## Contributing

Run the checks before opening a pull request:

```
claude plugin validate .
python3 scripts/plugins.py check
```

After changing `.claude-plugin/marketplace.json`, regenerate the table above with `python3 scripts/plugins.py readme`.

## Licence

MIT, unless a plugin's own `LICENSE` says otherwise.
