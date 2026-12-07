#!/usr/bin/env python3
"""Repository checks and README listing for this plugin marketplace.

    python3 scripts/plugins.py check    # fail on any problem (CI runs this)
    python3 scripts/plugins.py readme   # regenerate the plugin table in README.md

`claude plugin validate` covers the manifests' schema; this script covers what
it does not: that the Claude and Codex marketplaces agree, that each plugin
folder is complete, and that the README listing is current.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLAUDE_MARKETPLACE = ROOT / ".claude-plugin/marketplace.json"
CODEX_MARKETPLACE = ROOT / ".agents/plugins/marketplace.json"
README = ROOT / "README.md"
START, END = "<!-- plugins:start -->", "<!-- plugins:end -->"
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def frontmatter(text: str) -> dict:
    match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not match:
        return {}
    fields = {}
    for line in match.group(1).splitlines():
        key, sep, value = line.partition(":")
        if sep and key.strip() and not key.startswith(" "):
            fields[key.strip()] = value.strip().strip("'\"")
    return fields


def table(marketplace: dict) -> str:
    rows = [
        "| Plugin | What it does | Category | Install in Claude Code |",
        "|---|---|---|---|",
    ]
    for p in marketplace["plugins"]:
        label = p.get("displayName", p["name"])
        link = p["source"].removeprefix("./")
        install = f"`/plugin install {p['name']}@{marketplace['name']}`"
        rows.append(f"| [{label}]({link}) | {p['description']} | {p.get('category', '')} | {install} |")
    return "\n".join(rows)


def readme_with_table(readme: str, marketplace: dict) -> str:
    pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)
    if not pattern.search(readme):
        raise SystemExit(f"README.md has no {START} … {END} block")
    return pattern.sub(f"{START}\n{table(marketplace)}\n{END}", readme)


def check() -> list[str]:
    problems: list[str] = []
    claude = load(CLAUDE_MARKETPLACE)
    codex = load(CODEX_MARKETPLACE)

    if claude["name"] != codex["name"]:
        problems.append(f"marketplace names differ: Claude '{claude['name']}', Codex '{codex['name']}'")

    folders = sorted(d.name for d in (ROOT / "plugins").iterdir() if d.is_dir())
    claude_entries = {p["name"]: p for p in claude["plugins"]}
    codex_entries = {p["name"]: p for p in codex["plugins"]}

    for name in folders:
        if name not in claude_entries:
            problems.append(f"plugins/{name} is not listed in {CLAUDE_MARKETPLACE.relative_to(ROOT)}")
        if name not in codex_entries:
            problems.append(f"plugins/{name} is not listed in {CODEX_MARKETPLACE.relative_to(ROOT)}")
    for name in set(claude_entries) | set(codex_entries):
        if name not in folders:
            problems.append(f"marketplace lists '{name}' but plugins/{name} does not exist")

    for name in folders:
        d = ROOT / "plugins" / name
        where = f"plugins/{name}"
        if not NAME_RE.match(name):
            problems.append(f"{where}: folder name must be lowercase-hyphenated")
        for required in ("README.md", "LICENSE", ".claude-plugin/plugin.json", "plugin.json"):
            if not (d / required).is_file():
                problems.append(f"{where}: missing {required}")
        if problems and any(p.startswith(f"{where}: missing") for p in problems):
            continue

        cm = load(d / ".claude-plugin/plugin.json")
        pm = load(d / "plugin.json")
        if cm.get("name") != name:
            problems.append(f"{where}: .claude-plugin/plugin.json name '{cm.get('name')}' is not the folder name")
        for key in ("name", "version", "description", "license"):
            if cm.get(key) != pm.get(key):
                problems.append(f"{where}: '{key}' differs between .claude-plugin/plugin.json and plugin.json")

        entry = claude_entries.get(name)
        if entry:
            if entry.get("source") != f"./plugins/{name}":
                problems.append(f"{where}: Claude marketplace source should be ./plugins/{name}")
            for key in ("version", "description"):
                if entry.get(key) != cm.get(key):
                    problems.append(f"{where}: Claude marketplace '{key}' differs from plugin.json")
        centry = codex_entries.get(name)
        if centry:
            src = centry.get("source")
            path = src.get("path") if isinstance(src, dict) else src
            if path != f"./plugins/{name}":
                problems.append(f"{where}: Codex marketplace path should be ./plugins/{name}")
            policy = centry.get("policy", {})
            if "installation" not in policy or "authentication" not in policy or "category" not in centry:
                problems.append(f"{where}: Codex entry needs policy.installation, policy.authentication and category")

        skills = sorted((d / "skills").glob("*/SKILL.md"))
        if not skills:
            problems.append(f"{where}: no skills/*/SKILL.md")
        for skill in skills:
            fm = frontmatter(skill.read_text(encoding="utf-8"))
            rel = skill.relative_to(ROOT)
            if fm.get("name") != skill.parent.name:
                problems.append(f"{rel}: frontmatter name must equal its folder name '{skill.parent.name}'")
            desc = fm.get("description", "")
            if not desc:
                problems.append(f"{rel}: frontmatter needs a description")
            elif len(desc) > 1024:
                problems.append(f"{rel}: description is {len(desc)} characters (max 1024)")

    readme = README.read_text(encoding="utf-8")
    if readme_with_table(readme, claude) != readme:
        problems.append("README.md plugin table is out of date: run `python3 scripts/plugins.py readme`")
    return problems


def main() -> None:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    if cmd == "readme":
        README.write_text(readme_with_table(README.read_text(encoding="utf-8"), load(CLAUDE_MARKETPLACE)), encoding="utf-8")
        print("README.md plugin table updated.")
    elif cmd == "check":
        problems = check()
        for p in problems:
            print(f"::error::{p}")
        if problems:
            sys.exit(f"{len(problems)} problem(s).")
        print("All checks passed.")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
