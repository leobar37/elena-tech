# Elena Tech Agent Resources

Public, installable resources for agents that interact with Elena Tech products.
This repository is a generated mirror. The normative sources live in
`apps/avileo/agent-skills` in the Elena Tech monorepo.

## Skills

| Skill                | Purpose                                                                                                                                      | Credential boundary                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `avileo-key-routing` | Chooses the correct Avileo credential boundary before an operation.                                                                          | Does not execute privileged operations.                                                             |
| `avileo-catalog`     | Safely inspects and manages a registered Avileo `tienda` catalog.                                                                            | Requires injected `AVILEO_AGENT_API_KEY` (`avileo_sk_`).                                            |
| `avileo-storefront`  | Builds a public catalog/storefront with TanStack Start and the SDK.                                                                          | Uses a publishable tenant-bound Client Key (`avileo_pk_`).                                          |
| `kuati-store`        | Manages one Kuati retail store through the published catalog CLI.                                                                            | Requires injected `AVILEO_AGENT_API_KEY`; the Kuati API origin is fixed by the skill.               |
| `doncita-store`      | Manages one Doncita appointment business (services, professionals, availability, agenda, storefront) through the published catalog CLI.      | Requires injected `AVILEO_AGENT_API_KEY`; the Doncita API origin is fixed by the skill.             |
| `kuati-storefront`   | Builds the public Kuati storefront with the Avileo SDK and the fixed Kuati origin.                                                           | Uses a publishable `avileo_pk_` Client Key; no base URL is requested.                               |
| `web-page-templates` | Builds public sites, landings, and storefronts from the standard Elena/Avileo templates with one consistent visual and engineering standard. | No credentials; only the publishable `avileo_pk_` may reach the browser, via env or runtime config. |

Install the catalog skill for Codex, Claude Code, or another compatible host:

```sh
npx skills add leobar37/elena-tech --skill avileo-catalog
```

Install the storefront skill when building a customer-facing catalog, cart,
checkout, or assistant for any Avileo cell:

```sh
npx skills add leobar37/elena-tech --skill avileo-storefront
```

Install the Kuati store skill to manage one Kuati retail store. It fixes the
origin to `https://tienda.theelena.me`, so only the Agent Key is injected:

```sh
npx skills add leobar37/elena-tech --skill kuati-store
```

Install the Doncita appointments skill to manage one Doncita appointment
business. It fixes the origin to `https://doncita.theelena.me`, so only the
Agent Key is injected:

```sh
npx skills add leobar37/elena-tech --skill doncita-store
```

Install the Kuati storefront skill to build that store's public web app. It
also uses the fixed Kuati origin; only the `avileo_pk_` Client Key is needed:

```sh
npx skills add leobar37/elena-tech --skill kuati-storefront
```

Install the web-page skill when building any public site, landing, or brand
page, or when choosing between the standard templates:

```sh
npx skills add leobar37/elena-tech --skill web-page-templates
```

## Starter

`starters/avileo-storefront` is the official lean TanStack Start template for a
public Avileo storefront: SDK provider, catalog, guest cart, checkout and the
optional chat assistant, with a neutral theme and no client branding. Clone it
instead of scaffolding by hand:

```sh
git clone --depth 1 https://github.com/leobar37/elena-tech
cp -r elena-tech/starters/avileo-storefront mi-negocio
```

For a Kuati storefront, keep the starter and replace its API URL with
`https://tienda.theelena.me`; do not ask the user for another origin.

## Credential policy

| Credential   | Intended use                                                                   | Public skill behavior                                                                                                         |
| ------------ | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `avileo_pk_` | Browser-facing public storefront SDK access.                                   | Never use it for dashboard, catalog-agent, or admin automation.                                                               |
| `avileo_sk_` | Secret, tenant-scoped catalog agent access for registered `tienda` businesses. | Use only via injected `AVILEO_AGENT_API_KEY` and the official catalog CLI.                                                    |
| `sak_`       | Cross-product System Admin operator access.                                    | Never supply it to tenant catalog tooling. No public execution skill exists until a secret-safe System Admin CLI is released. |

Secrets never belong in this repository, command arguments, examples, input
files, or logs. The Kuati API origin is not a secret; it is public product
configuration pinned by the Kuati skills.

## Distribution

Do not edit generated skill files here. The `Sync Avileo Agent Skills` workflow
exports the normative source and opens a reviewable pull request when drift is
found.
