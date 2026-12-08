# REST fallback when the CLI cannot answer

The pinned CLI wraps this REST surface. Use it only when the CLI is missing an
operation, fails to start, or returns a protocol error you cannot resolve — and
never invent an endpoint, header or body that is not listed here.

## Discover the deployed contract first

```sh
curl -sS -o /dev/null -w '%{content_type}\n' https://avileo.theelena.me/docs/json
```

`application/json` means the OpenAPI document is exposed: read it and treat it as
authoritative. `text/html` means the edge is serving the SPA instead; keep using
this reference and the pinned CLI, and report the gap. The document is built from
the running routes, so it can include operations newer than the pinned CLI.

## Fixed origin and headers

Use the same origin as the CLI session. Never accept another base URL.

| Header                 | When                                           | Value                                     |
| ---------------------- | ---------------------------------------------- | ----------------------------------------- |
| `x-avileo-agent-key`   | every request                                  | the `avileo_sk_` Agent Key, host-injected |
| `idempotency-key`      | every mutation (`POST`/`PATCH`/`PUT`/`DELETE`) | a fresh UUID per logical operation        |
| `x-avileo-approval-id` | applying an approved proposal                  | the approval id, not a key                |

The Agent Key never goes in a URL, query string, source file, log or prompt. A
`avileo_pk_` Client Key and a `sak_` System Admin key are not substitutes.

Every response uses one envelope:

```json
{ "success": true, "data": { } }
{ "success": false, "error": { "code": "CONFLICT", "message": "…", "details": { } } }
```

## Agent surface

Base path: `/api/v1/agent`. `GET` reads do not need an approval. `POST`, `PATCH`,
`PUT` and `DELETE` on catalog resources create a **proposal**; nothing mutates
the catalog until a human approves it and the approved operation is applied.

### Business and proposals

| Method | Path                     | Purpose                                          |
| ------ | ------------------------ | ------------------------------------------------ |
| GET    | `/business/profile`      | profile of the business bound to the key         |
| POST   | `/operations`            | create a proposal for one operation              |
| GET    | `/operations/:id`        | proposal state, diff, `approvalUrl`, expiry      |
| POST   | `/operations/:id/apply`  | apply an approved profile or Client Key proposal |
| POST   | `/operation-batches`     | propose several operations as one review         |
| GET    | `/operation-batches/:id` | batch state                                      |

### Catalog reads

| Method | Path                                               | Purpose                                                                                |
| ------ | -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| GET    | `/catalog/products`                                | list products (`search`, `categoryId`, `uncategorized`, `isActive`, `limit`, `offset`) |
| GET    | `/catalog/products/:productId`                     | one product with variants, tags, images                                                |
| GET    | `/catalog/products/:productId/variants`            | variants of a product                                                                  |
| GET    | `/catalog/variants/:variantId`                     | one variant                                                                            |
| GET    | `/catalog/categories`                              | categories                                                                             |
| GET    | `/catalog/categories/:id`                          | one category                                                                           |
| GET    | `/catalog/tags`                                    | tags                                                                                   |
| GET    | `/catalog/tags/:id`                                | one tag                                                                                |
| GET    | `/catalog/assets`                                  | catalog assets                                                                         |
| GET    | `/catalog/assets/:id`                              | one asset                                                                              |
| GET    | `/catalog/variants/:variantId/inventory`           | stock of a variant                                                                     |
| GET    | `/catalog/variants/:variantId/inventory/movements` | inventory movements                                                                    |

### Catalog proposals

| Method | Path                                            | Purpose                            |
| ------ | ----------------------------------------------- | ---------------------------------- |
| POST   | `/catalog/products`                             | propose creating a product         |
| PATCH  | `/catalog/products/:productId`                  | propose updating a product         |
| POST   | `/catalog/products/:productId/deactivate`       | propose deactivating a product     |
| POST   | `/catalog/products/:productId/variants`         | propose creating a variant         |
| PATCH  | `/catalog/variants/:variantId`                  | propose updating a variant         |
| POST   | `/catalog/variants/:variantId/deactivate`       | propose deactivating a variant     |
| POST   | `/catalog/products/:productId/variants/reorder` | propose variant order              |
| POST   | `/catalog/categories`                           | propose creating a category        |
| PATCH  | `/catalog/categories/:id`                       | propose updating a category        |
| DELETE | `/catalog/categories/:id`                       | propose deleting an empty category |
| POST   | `/catalog/tags`                                 | propose creating a tag             |
| PATCH  | `/catalog/tags/:id`                             | propose updating a tag             |
| DELETE | `/catalog/tags/:id`                             | propose deleting a tag             |
| POST   | `/catalog/assets/upload`                        | upload an approved local asset     |
| POST   | `/catalog/assets/import`                        | import an approved remote asset    |
| PATCH  | `/catalog/assets/:assetId`                      | propose asset metadata changes     |
| POST   | `/catalog/variants/:variantId/inventory/adjust` | propose a stock adjustment         |
| PUT    | `/catalog/variants/:variantId/inventory`        | propose setting stock              |

### Bulk import

| Method | Path                         | Purpose                                                             |
| ------ | ---------------------------- | ------------------------------------------------------------------- |
| POST   | `/catalog/imports/images`    | stage one temporary image for an import                             |
| POST   | `/catalog/imports/preview`   | durable preview (`importId`, per-item action and status)            |
| POST   | `/catalog/imports/:id/apply` | without the approval header: create the proposal; with it: apply    |
| GET    | `/catalog/imports/:id`       | run status with `summary`, `retryable`, `error` and `items[].error` |

Approving a catalog import in the Avileo/Kuati review screen applies it and
consumes the proposal. After that, read `GET /catalog/imports/:id` — do not
re-apply for a second confirmation. A `CONFLICT` at that point means it was
already applied.

## When a fallback is not enough

A proposal that cannot be created through the REST surface (scope denial,
missing capability, expired key) is not solved by crafting a request: stop and
report the exact `error.code` with the request path. Human approval and tenant
scope stay outside the agent's reach.
