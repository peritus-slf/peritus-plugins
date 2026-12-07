# Planning phase: question bank and output templates

Work through these with the user one topic at a time. Ask a few questions, listen, and follow up on vague answers. Don't paste the whole list at once. Write the answers into `PLAN.md` in the project as you go, and show it back for sign-off before building.

## 1. Requirements

Purpose and audience
- What is this for: a sales demo, a pilot, or the real intranet? Who will see it first?
- Who uses it? Roles, rough headcount, offices, languages. How many people work away from a desk or mostly on a phone?
- What are the three things people most often need from an intranet here today, and where do they go for them now (email, Teams, a shared drive, asking a colleague)?

Content and data
- What sections are must-have and what are nice-to-have? Common ones: news, documents, events, people directory, HR, IT help, quick links, canteen menu, polls, onboarding.
- For each section: live SharePoint data (which site, list or library), another system (HR, payroll, ticketing), or sample content for now?
- Who writes the news and maintains the content after launch?
- Anything that must not appear (salaries, personal data, client names)?

Constraints
- Is the user a SharePoint or Global admin, or who is? (Needed for the app catalog and deployment.)
- Any branding, accessibility (WCAG level) or language requirements?
- Deadline, and what "done" looks like for the first showing.

Done when you can state in one paragraph who it is for, what they will do there, and what data each section uses.

## 2. Reference page

Ask: "Is there an intranet, website or app whose look or structure you like? A link or screenshots are fine."

- **Public URL**: open it, then note the layout (header, hero, grid), navigation model, components worth borrowing, density, tone, and anything to avoid. Take a screenshot for `PLAN.md`.
- **Behind a login** (another company's intranet, the user's current one): ask for screenshots instead of credentials.
- **None**: offer two or three directions in one sentence each (calm and editorial; dense dashboard; friendly and visual) and let them pick.

Record what you will borrow as concrete decisions ("hero with greeting and date", "six quick-link tiles", "news as a lead story plus a 2-up grid"), not adjectives.

## 3. User stories and journeys

Push for specifics. For each story get the role, the trigger, the goal, and how they know they're done. Aim for 4–8 stories that cover:

- a typical employee on a normal morning;
- a new starter on day one;
- someone on a phone, away from a desk;
- a manager or approver;
- the content owner who publishes news;
- something going wrong (a broken laptop, a sick day, a lost password).

Story format:

> As a **<role>**, when **<trigger>**, I want to **<goal>**, so that **<outcome>**.

Then map each story to a journey: the steps a user *might* take and the step they *should* be directed to. That is where the design steers them: FAQ before ticket, self-service before email.

| # | Story | Entry point | Steps (route → action) | Where we steer them | Done state |
|---|---|---|---|---|---|
| 1 | New starter needs the staff handbook | Home → "Nýjustu skjöl" or the Skjöl nav | `#/skjol` → filter *Handbækur* → open handbook | Onboarding checklist pinned at top of Skjöl | Handbook open |
| 2 | Employee is sick | Home quick link *Mannauður* | `#/mannaudur` → FAQ "Hvað geri ég ef ég veikist?" | FAQ answer with the one action to take | Knows to tell manager + register |
| 3 | Laptop broken | Quick link *Tölvuaðstoð* | `#/tolvuadstod` → check system status → send request | Status first, so known outages don't become tickets | Request reference shown |

Ask for each journey: "What would they try first? What should happen if they land somewhere else?" Fold the answers into the site map.

**Site map.** Derive routes from the journeys, not the other way round:

```
#/                home: greeting, quick links, latest news, docs, events, new people
#/frettir         news list → #/frettir/<n> article
#/skjol           documents: search + category filter
#/vidburdir       calendar → #/vidburdir/<yyyy-mm>
#/folk            people directory: search + department filter
#/mannaudur       HR: key numbers, FAQ, payslips
#/tolvuadstod     IT: system status, request form
```

Done when every story has a route path and every route serves at least one story.

## 4. Design system

Ask: "Do you have a design system or brand guidelines I should follow?" Then take one of these paths.

**A. A named framework.** If they name one (Fluent UI 2, Material, their own component library), confirm the version and where its tokens live. Fluent UI 2 is the natural default inside Microsoft 365 if they have no preference. In a no-framework SPFx web part you use its tokens (colours, radii, type ramp), not its React components.

**B. A public website to borrow from** (their company site, usually). Open it and extract:

- *Colours*: CSS custom properties on `:root`, plus the computed `color` and `background-color` of the header, primary buttons, links and body text. Keep 1 primary, 1–2 accents, neutrals for text, muted text, lines and backgrounds, and status colours.
- *Logo*: an SVG in the header (best), otherwise `apple-touch-icon`, `og:image` or the favicon. Note the light and dark variants.
- *Fonts*: the computed `font-family` of headings and body, and where they load from (Google Fonts link, `@font-face`). Check the licence: a web font licensed for their public site may not cover an intranet. If unsure, use the closest system font stack and say so.
- *Shape and feel*: border radius, shadow depth, spacing scale, image style.

Show the extracted palette back as swatches with hex values and ask them to confirm before using it. A logo or font taken from a site still needs the owner's permission. It is fine for their own brand; ask when it belongs to someone else.

**C. Files.** Ask them to upload or point to the folder: a brand guide PDF, a design-tokens JSON, a Figma export, logo SVGs, font files. Read them and pull out the same items as in B.

**D. Nothing yet.** Propose a palette and type pairing from the reference page and the tone they chose, and get a yes.

Output: a tokens table, which then becomes the `// BRAND` block at the top of the SCSS.

| Token | Value | Used for |
|---|---|---|
| `$fjord` (primary) | `#0e3a4f` | top bar, headers, event dates |
| `$teal` (accent) | `#1f8a8a` | links, buttons, focus |
| `$sand` (background) | `#f6f3ee` | page background |
| `$muted` | `#5d6b73` | secondary text |
| font | Segoe UI Variable / system | all text |

## 5. PLAN.md skeleton

```markdown
# <Company> intranet: plan

## TL;DR
<one paragraph: who, what, live vs sample data, first showing date>

## Requirements
## Reference
## User stories and journeys
<table from section 3>
## Site map
## Design tokens
<table from section 4, logo + font sources and licence notes>
## Data sources
| Section | Source | Live or sample |
## Tenant changes needing approval
## Open questions
```

Get an explicit "go" on `PLAN.md` before scaffolding.
